import Stripe from 'stripe';
import type { Request, Response } from 'express';
import { storage } from './storage';

// Initialize Stripe with secret key (conditional to allow app startup without keys)
let stripe: Stripe | null = null;

if (process.env.STRIPE_SECRET_KEY) {
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: '2024-12-18.acacia' as Stripe.LatestApiVersion,
  });
  console.log('Stripe initialized successfully');
} else {
  console.warn('STRIPE_SECRET_KEY not configured - Stripe payments will not work');
}

/**
 * Buffer the raw body for Stripe signature verification
 */
export function bufferRawBody(readable: any): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    readable.on('data', (chunk: Buffer) => chunks.push(chunk));
    readable.on('end', () => resolve(Buffer.concat(chunks)));
    readable.on('error', reject);
  });
}

/**
 * Handle Stripe webhook events
 */
export async function handleStripeWebhook(req: Request, res: Response) {
  if (!stripe) {
    console.error('Stripe not initialized - missing STRIPE_SECRET_KEY');
    return res.status(500).json({ error: 'Payment system not configured' });
  }

  const sig = req.headers['stripe-signature'] as string;
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error('STRIPE_WEBHOOK_SECRET not configured');
    return res.status(500).json({ error: 'Webhook secret not configured' });
  }

  let event: Stripe.Event;

  try {
    // Get the raw body for signature verification
    const buf = await bufferRawBody(req);
    
    // Construct event with signature verification
    event = stripe.webhooks.constructEvent(buf, sig, webhookSecret);
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).json({ error: `Webhook Error: ${err.message}` });
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        
        console.log('✅ Payment complete', {
          id: session.id,
          amount_total: session.amount_total,
          customer_email: session.customer_email,
          referral: session.metadata?.referral || '',
        });

        // Log payment to database
        if (session.customer_email) {
          const user = await storage.getUserByUsername(session.customer_email);
          if (user) {
            // Update user balance with MTN tokens
            const mtnAmount = (session.amount_total || 0) / 100; // Convert cents to dollars
            await storage.updateUserBalance(user.id, user.balance + mtnAmount);
            
            // Create a deposit record
            await storage.createDeposit({
              userId: user.id,
              amount: mtnAmount,
              fromAddress: 'stripe_payment',
              toAddress: '0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f',
              network: 'stripe',
              txHash: session.payment_intent as string,
              status: 'confirmed',
              creditedToBalance: true,
            });

            // Process referral if exists
            if (session.metadata?.referral) {
              const referrer = await storage.getUserByUsername(session.metadata.referral);
              if (referrer) {
                // Give referrer 10% bonus
                const referralBonus = mtnAmount * 0.1;
                await storage.updateUserBalance(referrer.id, referrer.balance + referralBonus);
                console.log(`Referral bonus of ${referralBonus} MTN given to ${session.metadata.referral}`);
              }
            }
          }
        }
        break;
      }

      case 'payment_intent.succeeded': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.log('💰 Payment intent succeeded:', paymentIntent.id);
        break;
      }

      case 'payment_intent.payment_failed': {
        const paymentIntent = event.data.object as Stripe.PaymentIntent;
        console.error('❌ Payment failed:', paymentIntent.id);
        break;
      }

      case 'customer.subscription.created':
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        console.log('📅 Subscription event:', subscription.id, event.type);
        
        // Update user subscription status if needed
        if (subscription.customer) {
          const users = await storage.getAllUsers();
          const user = users.find(u => u.stripeCustomerId === subscription.customer);
          if (user) {
            await storage.updateUser(user.id, {
              stripeSubscriptionId: subscription.id,
              subscriptionStatus: subscription.status,
            });
          }
        }
        break;
      }

      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        console.log('🚫 Subscription cancelled:', subscription.id);
        
        // Update user subscription status
        if (subscription.customer) {
          const users = await storage.getAllUsers();
          const user = users.find(u => u.stripeCustomerId === subscription.customer);
          if (user) {
            await storage.updateUser(user.id, {
              stripeSubscriptionId: null,
              subscriptionStatus: 'cancelled',
            });
          }
        }
        break;
      }

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (err: any) {
    console.error('Webhook handler error:', err);
    res.status(500).json({ error: 'Webhook handler error' });
  }
}

/**
 * Create a Stripe checkout session
 */
export async function createCheckoutSession(req: Request, res: Response) {
  if (!stripe) {
    console.error('Stripe not initialized - missing STRIPE_SECRET_KEY');
    return res.status(500).json({ error: 'Payment system not configured' });
  }

  try {
    const { amount, referral, successUrl, cancelUrl } = req.body;
    
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'MetaTron Tokens (MTN)',
              description: 'Contribute to the cosmic wealth redistribution pool',
            },
            unit_amount: Math.round(amount * 100), // Convert to cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: successUrl || `${req.headers.origin}/dashboard?payment=success`,
      cancel_url: cancelUrl || `${req.headers.origin}/deposits?payment=cancelled`,
      metadata: {
        referral: referral || '',
      },
    });

    res.json({ sessionId: session.id, url: session.url });
  } catch (error: any) {
    console.error('Error creating checkout session:', error);
    res.status(500).json({ error: error.message });
  }
}

/**
 * Create a payment intent for custom payment flows
 */
export async function createPaymentIntent(req: Request, res: Response) {
  if (!stripe) {
    console.error('Stripe not initialized - missing STRIPE_SECRET_KEY');
    return res.status(500).json({ error: 'Payment system not configured' });
  }

  try {
    const { amount, metadata } = req.body;
    
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency: 'usd',
      metadata: metadata || {},
    });
    
    res.json({ 
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    });
  } catch (error: any) {
    console.error('Error creating payment intent:', error);
    res.status(500).json({ error: error.message });
  }
}