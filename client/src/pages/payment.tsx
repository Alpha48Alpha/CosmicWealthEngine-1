import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { 
  CreditCard, 
  Sparkles, 
  Shield, 
  Check, 
  Zap,
  Gift,
  TrendingUp,
  Star,
  Heart,
  Coins,
  ArrowRight
} from "lucide-react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements, CardElement, useStripe, useElements } from "@stripe/react-stripe-js";
import { apiRequest } from "@/lib/queryClient";

// Initialize Stripe with public key from environment
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || "");

interface PaymentPlan {
  id: string;
  name: string;
  amount: number;
  mtnReward: number;
  description: string;
  popular?: boolean;
  type: "one-time" | "subscription";
  interval?: "month" | "year";
}

const paymentPlans: PaymentPlan[] = [
  {
    id: "starter",
    name: "Starter Pack",
    amount: 25,
    mtnReward: 1000,
    description: "Perfect for beginners",
    type: "one-time"
  },
  {
    id: "growth",
    name: "Growth Bundle",
    amount: 100,
    mtnReward: 5000,
    description: "Best value for active participants",
    type: "one-time",
    popular: true
  },
  {
    id: "wealth",
    name: "Wealth Creator",
    amount: 500,
    mtnReward: 30000,
    description: "Maximum impact & rewards",
    type: "one-time"
  },
  {
    id: "monthly",
    name: "Monthly Membership",
    amount: 20,
    mtnReward: 500,
    description: "Recurring MTN rewards",
    type: "subscription",
    interval: "month"
  },
  {
    id: "annual",
    name: "Annual Membership",
    amount: 200,
    mtnReward: 7000,
    description: "Best subscription value",
    type: "subscription",
    interval: "year",
    popular: true
  }
];

function CheckoutForm({ selectedPlan }: { selectedPlan: PaymentPlan }) {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [email, setEmail] = useState("");

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    if (!email) {
      toast({
        title: "Email Required",
        description: "Please enter your email address",
        variant: "destructive"
      });
      return;
    }

    setIsProcessing(true);

    try {
      // Create payment intent on backend
      const response = await apiRequest("POST", "/api/payments/create-intent", {
        planId: selectedPlan.id,
        email: email
      });

      const data = await response.json();
      const { clientSecret } = data;

      // Confirm payment with Stripe
      const cardElement = elements.getElement(CardElement);
      if (!cardElement) {
        throw new Error("Card element not found");
      }

      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: cardElement,
          billing_details: {
            email: email
          }
        }
      });

      if (error) {
        throw error;
      }

      if (paymentIntent?.status === "succeeded") {
        toast({
          title: "Payment Successful!",
          description: `You've received ${selectedPlan.mtnReward.toLocaleString()} MTN tokens`,
        });
      }
    } catch (error: any) {
      toast({
        title: "Payment Failed",
        description: error.message || "An error occurred during payment",
        variant: "destructive"
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="email">Email Address</Label>
        <Input
          id="email"
          type="email"
          placeholder="your@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          data-testid="input-email"
        />
      </div>

      <div className="space-y-2">
        <Label>Card Details</Label>
        <div className="p-3 border rounded-lg">
          <CardElement
            options={{
              style: {
                base: {
                  fontSize: "16px",
                  color: "#424770",
                  "::placeholder": {
                    color: "#aab7c4"
                  }
                },
                invalid: {
                  color: "#9e2146"
                }
              }
            }}
          />
        </div>
      </div>

      <div className="bg-muted/50 rounded-lg p-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span>Plan</span>
          <span className="font-medium">{selectedPlan.name}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span>Amount</span>
          <span className="font-medium">${selectedPlan.amount}</span>
        </div>
        <Separator className="my-2" />
        <div className="flex justify-between">
          <span className="font-medium">MTN Reward</span>
          <span className="text-lg font-bold text-primary">
            {selectedPlan.mtnReward.toLocaleString()} MTN
          </span>
        </div>
      </div>

      <Button 
        type="submit" 
        className="w-full" 
        size="lg"
        disabled={!stripe || isProcessing}
        data-testid="button-pay"
      >
        {isProcessing ? (
          <>
            <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
            Processing...
          </>
        ) : (
          <>
            <CreditCard className="w-4 h-4 mr-2" />
            Pay ${selectedPlan.amount}
          </>
        )}
      </Button>

      <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <Shield className="w-4 h-4" />
          Secure Payment
        </div>
        <div className="flex items-center gap-1">
          <Zap className="w-4 h-4" />
          Instant Delivery
        </div>
      </div>
    </form>
  );
}

function PaymentContent() {
  const [selectedPlan, setSelectedPlan] = useState<PaymentPlan>(paymentPlans[1]);
  const { toast } = useToast();

  const benefits = [
    { icon: Heart, text: "Support wealth redistribution" },
    { icon: Star, text: "Boost your Soul Score" },
    { icon: Gift, text: "Receive MTN token rewards" },
    { icon: TrendingUp, text: "Participate in governance" }
  ];

  return (
    <div className="container mx-auto p-6 max-w-7xl space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-4xl font-bold">Buy MTN Tokens</h1>
        <p className="text-muted-foreground">
          Purchase MTN to participate in the cosmic wealth engine
        </p>
      </div>

      {/* Benefits */}
      <Card className="bg-gradient-to-r from-primary/10 to-purple-500/10 border-primary/20">
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {benefits.map((benefit, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-background/80 flex items-center justify-center">
                  <benefit.icon className="w-5 h-5 text-primary" />
                </div>
                <p className="text-sm font-medium">{benefit.text}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Plans Selection */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Select Your Package</CardTitle>
              <CardDescription>
                Choose a one-time purchase or subscription
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="one-time" className="space-y-4">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="one-time">One-Time Purchase</TabsTrigger>
                  <TabsTrigger value="subscription">Subscription</TabsTrigger>
                </TabsList>

                <TabsContent value="one-time" className="space-y-4">
                  <RadioGroup 
                    value={selectedPlan.id} 
                    onValueChange={(value) => {
                      const plan = paymentPlans.find(p => p.id === value);
                      if (plan) setSelectedPlan(plan);
                    }}
                  >
                    {paymentPlans
                      .filter(plan => plan.type === "one-time")
                      .map(plan => (
                        <div key={plan.id} className="relative">
                          <Label
                            htmlFor={plan.id}
                            className="flex items-center justify-between p-4 border rounded-lg cursor-pointer hover-elevate active-elevate-2"
                          >
                            <div className="flex items-center gap-3">
                              <RadioGroupItem value={plan.id} id={plan.id} />
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <p className="font-semibold">{plan.name}</p>
                                  {plan.popular && (
                                    <Badge variant="default" className="text-xs">
                                      Popular
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-sm text-muted-foreground">
                                  {plan.description}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-2xl font-bold">${plan.amount}</p>
                              <p className="text-sm text-primary font-medium">
                                {plan.mtnReward.toLocaleString()} MTN
                              </p>
                            </div>
                          </Label>
                        </div>
                      ))}
                  </RadioGroup>
                </TabsContent>

                <TabsContent value="subscription" className="space-y-4">
                  <RadioGroup 
                    value={selectedPlan.id} 
                    onValueChange={(value) => {
                      const plan = paymentPlans.find(p => p.id === value);
                      if (plan) setSelectedPlan(plan);
                    }}
                  >
                    {paymentPlans
                      .filter(plan => plan.type === "subscription")
                      .map(plan => (
                        <div key={plan.id} className="relative">
                          <Label
                            htmlFor={plan.id}
                            className="flex items-center justify-between p-4 border rounded-lg cursor-pointer hover-elevate active-elevate-2"
                          >
                            <div className="flex items-center gap-3">
                              <RadioGroupItem value={plan.id} id={plan.id} />
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <p className="font-semibold">{plan.name}</p>
                                  {plan.popular && (
                                    <Badge variant="default" className="text-xs">
                                      Best Value
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-sm text-muted-foreground">
                                  {plan.description}
                                </p>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-2xl font-bold">
                                ${plan.amount}/{plan.interval === "month" ? "mo" : "yr"}
                              </p>
                              <p className="text-sm text-primary font-medium">
                                {plan.mtnReward.toLocaleString()} MTN/{plan.interval === "month" ? "mo" : "yr"}
                              </p>
                            </div>
                          </Label>
                        </div>
                      ))}
                  </RadioGroup>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Token Economics */}
          <Card>
            <CardHeader>
              <CardTitle>MTN Token Rewards</CardTitle>
              <CardDescription>
                Understanding your token allocation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Coins className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">Instant Rewards</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Tokens delivered immediately after payment
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">Soul Score Boost</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Purchases increase your cosmic alignment
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">Value Growth</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Participate in wealth redistribution cycles
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-primary" />
                    <span className="text-sm font-medium">DAO Voting</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Governance rights proportional to holdings
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Checkout Form */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Secure Checkout</CardTitle>
              <CardDescription>
                Complete your purchase
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Elements stripe={stripePromise}>
                <CheckoutForm selectedPlan={selectedPlan} />
              </Elements>
            </CardContent>
          </Card>

          {/* Trust Badges */}
          <Card className="bg-muted/50">
            <CardContent className="pt-6 space-y-3">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-500" />
                <span className="text-sm">256-bit SSL encryption</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-500" />
                <span className="text-sm">PCI DSS compliant</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-500" />
                <span className="text-sm">Instant token delivery</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-500" />
                <span className="text-sm">24/7 support</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Critical Address Footer */}
      <Card className="bg-gradient-to-r from-primary/10 to-purple-500/10 border-primary/20">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium mb-1">Direct Token Purchase Address</p>
              <code className="text-xs font-mono">0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f</code>
              <p className="text-xs text-muted-foreground mt-1">
                Send ETH directly to receive MTN at current rate
              </p>
            </div>
            <Sparkles className="w-8 h-8 text-primary animate-pulse" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function Payment() {
  return <PaymentContent />;
}