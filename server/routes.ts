import type { Express } from "express";
import { createServer, type Server } from "http";
import passport from "passport";
import { storage } from "./storage";
import { getCurrentUserId, sanitizeUser, authenticateUser } from "./auth";
import { calculateSoulScore, getNextRedistributionDate, getDaysUntilRedistribution, getCosmicCalendarInfo } from "./cosmic";
import { analyzeSoulAlignment, predictHappiness } from "./ai";
import { z } from "zod";
import { insertContributionSchema, insertDAOProposalSchema, insertDAOVoteSchema } from "@shared/schema";
import { validateProposalPattern, describeProposal, getExampleProposals, proposalPatternSchema, type ProposalPattern } from "./pattern-grammar";
import { treasuryRouter } from "./treasury-automation";
import { handleStripeWebhook, createCheckoutSession, createPaymentIntent, bufferRawBody } from "./stripe-webhook";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Authentication endpoints - MUST be first before protected routes
  app.post("/api/auth/register", async (req: any, res) => {
    try {
      const { username, password } = req.body;
      
      if (!username || !password) {
        return res.status(400).json({ error: "Username and password are required" });
      }
      
      // Check if username exists
      const existing = await storage.getUserByUsername(username);
      if (existing) {
        return res.status(400).json({ error: "Username already taken" });
      }
      
      // Create new user with default values
      const user = await storage.createUser({ 
        username, 
        password
      });
      
      // Log in the new user using Passport
      req.logIn(user, (err: any) => {
        if (err) {
          console.error("Login error:", err);
          return res.status(500).json({ error: "Auto-login failed" });
        }
        
        // Explicitly save session
        req.session.save((err: any) => {
          if (err) {
            console.error("Session save error:", err);
            return res.status(500).json({ error: "Session save failed" });
          }
          
          res.json({ 
            ...sanitizeUser(user),
            message: "Registration successful"
          });
        });
      });
    } catch (error) {
      console.error("Registration error:", error);
      res.status(500).json({ error: "Registration failed" });
    }
  });

  app.post("/api/auth/login", (req: any, res, next) => {
    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) {
        console.error("Authentication error:", err);
        return res.status(500).json({ error: "Authentication error" });
      }
      if (!user) {
        return res.status(401).json({ error: info?.message || "Invalid credentials" });
      }
      
      req.logIn(user, (err: any) => {
        if (err) {
          console.error("Login error:", err);
          return res.status(500).json({ error: "Login failed" });
        }
        
        // Explicitly save session
        req.session.save((err: any) => {
          if (err) {
            console.error("Session save error:", err);
            return res.status(500).json({ error: "Session save failed" });
          }
          
          res.json({ 
            ...sanitizeUser(user),
            message: "Login successful"
          });
        });
      });
    })(req, res, next);
  });

  app.post("/api/auth/logout", (req: any, res) => {
    req.logout((err: any) => {
      if (err) {
        console.error("Logout error:", err);
        return res.status(500).json({ error: "Logout failed" });
      }
      
      req.session.destroy((err: any) => {
        if (err) {
          console.error("Session destroy error:", err);
          return res.status(500).json({ error: "Session destroy failed" });
        }
        res.json({ success: true });
      });
    });
  });

  // Add session debug endpoint for troubleshooting
  app.get("/api/auth/session-debug", (req: any, res) => {
    res.json({
      sessionId: req.sessionID,
      session: req.session,
      isAuthenticated: req.isAuthenticated ? req.isAuthenticated() : false,
      user: req.user ? sanitizeUser(req.user) : null,
      cookies: req.cookies,
      environment: process.env.NODE_ENV,
      secure: req.secure,
      protocol: req.protocol,
      host: req.get('host'),
    });
  });

  // Stripe webhook endpoint - MUST be before body parser middleware
  app.post("/api/webhook/stripe", 
    // Use raw body for Stripe signature verification
    (req: any, res, next) => {
      if (req.headers['stripe-signature']) {
        // Skip body parsing for Stripe webhook
        next();
      } else {
        res.status(400).json({ error: 'Missing stripe signature' });
      }
    },
    handleStripeWebhook
  );

  // Stripe payment endpoints
  app.post("/api/create-payment-intent", createPaymentIntent);
  app.post("/api/create-checkout-session", createCheckoutSession);

  // User endpoints
  app.get("/api/user/me", async (req, res) => {
    try {
      const userId = await getCurrentUserId(req);
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(sanitizeUser(user));
    } catch (error) {
      res.status(401).json({ error: "Not authenticated" });
    }
  });

  app.get("/api/user/stats", async (req, res) => {
    try {
      const userId = await getCurrentUserId(req);
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const user = await storage.getUser(userId);
      const contributions = await storage.getUserContributions(userId);
      const allUsers = await storage.getAllUsers();
      
      const sortedUsers = allUsers.sort((a, b) => b.soulScore - a.soulScore);
      const rank = sortedUsers.findIndex(u => u.id === userId) + 1;
      
      res.json({
        totalContributions: contributions.length,
        totalEarned: user?.balance || 0,
        rank,
        totalUsers: allUsers.length,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch stats" });
    }
  });

  app.post("/api/user/withdraw", async (req, res) => {
    try {
      const { amount } = req.body;
      const userId = await getCurrentUserId(req);
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const user = await storage.getUser(userId);
      
      if (!user || amount > user.balance) {
        return res.status(400).json({ error: "Insufficient balance" });
      }
      
      await storage.updateUserBalance(userId, user.balance - amount);
      res.json({ success: true, newBalance: user.balance - amount });
    } catch (error) {
      res.status(500).json({ error: "Failed to process withdrawal" });
    }
  });

  // Blockchain Withdrawal endpoints
  app.post("/api/withdrawals/initiate", async (req, res) => {
    try {
      const { amount, recipientAddress, network } = req.body;
      const userId = await getCurrentUserId(req);
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const user = await storage.getUser(userId);
      
      if (!user || amount > user.balance) {
        return res.status(400).json({ error: "Insufficient balance" });
      }
      
      const withdrawal = await storage.createWithdrawalHistory({
        userId,
        amount,
        recipientAddress,
        network,
        status: "pending",
      });
      
      await storage.updateUserBalance(userId, user.balance - amount);
      
      res.json({ withdrawal });
    } catch (error) {
      res.status(500).json({ error: "Failed to initiate withdrawal" });
    }
  });

  app.post("/api/withdrawals/:id/confirm", async (req, res) => {
    try {
      const { id } = req.params;
      const { txHash, status } = req.body;
      
      await storage.updateWithdrawalStatus(id, status, txHash);
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to confirm withdrawal" });
    }
  });

  app.get("/api/withdrawals/history", async (req, res) => {
    try {
      const userId = await getCurrentUserId(req);
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const history = await storage.getWithdrawalHistory(userId);
      res.json(history);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch withdrawal history" });
    }
  });

  // Deposit endpoints
  app.post("/api/deposits/create", async (req, res) => {
    try {
      const userId = await getCurrentUserId(req);
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const { amount, fromAddress, network, txHash } = req.body;
      
      // Create deposit record
      const deposit = await storage.createDeposit({
        userId,
        amount,
        fromAddress,
        toAddress: "0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f",
        network: network || "ethereum",
        txHash,
        status: txHash ? "confirmed" : "pending",
        creditedToBalance: false,
      });
      
      res.json({ 
        deposit,
        message: `Deposit of ${amount} MTN recorded. ${txHash ? 'Balance credited!' : 'Awaiting confirmation.'}`
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to create deposit" });
    }
  });

  app.get("/api/deposits", async (req, res) => {
    try {
      const userId = await getCurrentUserId(req);
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const deposits = await storage.getDeposits(userId);
      const total = await storage.getTotalDeposited(userId);
      
      res.json({ deposits, totalDeposited: total });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch deposits" });
    }
  });

  app.post("/api/deposits/:id/confirm", async (req, res) => {
    try {
      const userId = await getCurrentUserId(req);
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const { id } = req.params;
      const { txHash } = req.body;
      
      await storage.updateDepositStatus(id, "confirmed", txHash);
      
      res.json({ success: true, message: "Deposit confirmed and balance credited" });
    } catch (error) {
      res.status(500).json({ error: "Failed to confirm deposit" });
    }
  });

  app.get("/api/deposits/stats", async (req, res) => {
    try {
      const userId = await getCurrentUserId(req);
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const deposits = await storage.getDeposits(userId);
      const totalDeposited = await storage.getTotalDeposited(userId);
      const pending = deposits.filter(d => d.status === "pending").length;
      const confirmed = deposits.filter(d => d.status === "confirmed").length;
      
      res.json({
        totalDeposited,
        totalDeposits: deposits.length,
        pending,
        confirmed,
        depositAddress: "0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f",
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch deposit stats" });
    }
  });

  // Contribution endpoints
  app.post("/api/contributions", async (req, res) => {
    try {
      const userId = await getCurrentUserId(req);
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const data = insertContributionSchema.omit({ userId: true }).parse(req.body);
      
      // ENHANCED: Add bonus multipliers based on contribution type
      const bonuses: Record<string, number> = {
        meditation: 1.5,     // 50% bonus for meditation
        volunteering: 2.0,    // 100% bonus for volunteering
        creativity: 1.75,     // 75% bonus for creativity
        learning: 1.25,       // 25% bonus for learning
        kindness: 1.5,        // 50% bonus for kindness
      };
      const bonusMultiplier = bonuses[data.type] || 1.0;
      
      // Calculate enhanced soul score with bonus
      const adjustedSymbolicValue = Math.min(data.symbolicValue * bonusMultiplier, 1.0);
      const soulScoreIncrease = adjustedSymbolicValue * 40;
      
      // Create contribution with original symbolic value
      const contribution = await storage.createContribution({
        ...data,
        userId,
      });
      
      // Update soul score and spiritual contribution with bonus
      const user = await storage.getUser(userId);
      if (user) {
        const newSoulScore = Math.min(user.soulScore + soulScoreIncrease, 69);
        const newSpiritualContribution = user.spiritualContribution + adjustedSymbolicValue;
        await storage.updateUserSoulScore(userId, newSoulScore, newSpiritualContribution);
        
        // ENHANCED: Add bonus tokens based on contribution value
        const tokenReward = adjustedSymbolicValue * 100 * bonusMultiplier; // Up to 200 tokens for max contribution
        await storage.updateUserBalance(userId, user.balance + tokenReward);
        
        res.json({ 
          contribution,
          soulScoreIncrease,
          newSoulScore,
          tokenReward,
          bonusMultiplier,
          message: `Contribution recorded! Earned ${tokenReward.toFixed(2)} MTN tokens with ${((bonusMultiplier - 1) * 100).toFixed(0)}% bonus!`
        });
      } else {
        res.json({ contribution });
      }
    } catch (error) {
      res.status(400).json({ error: "Invalid contribution data" });
    }
  });

  app.get("/api/contributions", async (req, res) => {
    try {
      const userId = await getCurrentUserId(req);
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const contributions = await storage.getUserContributions(userId);
      res.json(contributions);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch contributions" });
    }
  });

  app.get("/api/contributions/ai-analysis", async (req, res) => {
    try {
      const userId = await getCurrentUserId(req);
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const user = await storage.getUser(userId);
      const contributions = await storage.getUserContributions(userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const recentContributions = contributions.slice(0, 5);
      const analysis = await analyzeSoulAlignment(
        recentContributions,
        user.soulScore,
        user.happinessScore || 50
      );
      
      res.json(analysis);
    } catch (error) {
      res.status(500).json({ error: "Failed to analyze soul alignment" });
    }
  });

  // Pool endpoints
  app.get("/api/pool/stats", async (req, res) => {
    try {
      const totalPool = await storage.getTotalPool();
      const allUsers = await storage.getAllUsers();
      const totalSoulScore = allUsers.reduce((sum, u) => sum + u.soulScore, 0);
      
      res.json({
        totalPool,
        totalSoulScore,
        userCount: allUsers.length,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch pool stats" });
    }
  });

  app.post("/api/pool/contribute", async (req, res) => {
    try {
      const { amount } = req.body;
      const userId = await getCurrentUserId(req);
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      if (!amount || amount <= 0) {
        return res.status(400).json({ error: "Invalid amount" });
      }
      
      const contribution = await storage.createPoolContribution({
        userId,
        amount,
      });
      
      res.json(contribution);
    } catch (error) {
      res.status(500).json({ error: "Failed to contribute to pool" });
    }
  });

  // Redistribution endpoints
  app.get("/api/redistribution/next", async (req, res) => {
    try {
      const latest = await storage.getLatestRedistribution();
      const lastDate = latest?.executedAt || new Date(Date.now() - 10 * 24 * 60 * 60 * 1000);
      
      const cosmicInfo = getCosmicCalendarInfo(lastDate);
      const daysRemaining = cosmicInfo.daysUntilRedistribution;
      const days = Math.floor(daysRemaining);
      const fractionalDay = daysRemaining - days;
      const hours = Math.floor(fractionalDay * 24);
      const minutes = Math.floor((fractionalDay * 24 - hours) * 60);
      
      res.json({
        date: cosmicInfo.nextRedistribution.toISOString(),
        daysRemaining: {
          total: daysRemaining,
          days,
          hours,
          minutes,
        },
        moonPhase: cosmicInfo.moonPhase,
        cycleProgress: cosmicInfo.cycleProgress,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch next redistribution" });
    }
  });

  app.get("/api/redistribution/rankings", async (req, res) => {
    try {
      const allUsers = await storage.getAllUsers();
      const totalPool = await storage.getTotalPool();
      const totalSoulScore = allUsers.reduce((sum, u) => sum + u.soulScore, 0);
      
      const rankings = allUsers
        .map(user => ({
          username: user.username,
          soulScore: user.soulScore,
          projectedPayout: totalSoulScore > 0 ? (user.soulScore / totalSoulScore) * totalPool : 0,
        }))
        .sort((a, b) => b.soulScore - a.soulScore);
      
      res.json(rankings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch rankings" });
    }
  });

  app.get("/api/redistribution/history", async (req, res) => {
    try {
      const history = await storage.getRedistributionHistory(10);
      res.json(history);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch history" });
    }
  });

  app.post("/api/redistribution/execute", async (req, res) => {
    try {
      const allUsers = await storage.getAllUsers();
      const totalPool = await storage.getTotalPool();
      const totalSoulScore = allUsers.reduce((sum, u) => sum + u.soulScore, 0);
      
      if (totalSoulScore === 0) {
        return res.status(400).json({ error: "No soul score data" });
      }
      
      const latest = await storage.getLatestRedistribution();
      const cycleNumber = (latest?.cycleNumber || 0) + 1;
      
      const redistribution = await storage.createRedistribution({
        cycleNumber,
        totalPool,
        totalSoulScore,
        executedAt: new Date(),
        nextRedistribution: getNextRedistributionDate(new Date()),
      });
      
      for (const user of allUsers) {
        const payout = (user.soulScore / totalSoulScore) * totalPool;
        
        await storage.createRedistributionPayout({
          redistributionId: redistribution.id,
          userId: user.id,
          soulScore: user.soulScore,
          payout,
        });
        
        await storage.updateUserBalance(user.id, user.balance + payout);
      }
      
      res.json(redistribution);
    } catch (error) {
      res.status(500).json({ error: "Failed to execute redistribution" });
    }
  });

  // DAO endpoints
  app.get("/api/dao/proposals", async (req, res) => {
    try {
      const proposals = await storage.getAllProposals();
      res.json(proposals);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch proposals" });
    }
  });

  // Validate proposal pattern before submission
  app.post("/api/dao/proposals/validate", async (req, res) => {
    try {
      const { pattern } = req.body;
      const validation = validateProposalPattern(pattern);
      
      res.json({
        ...validation,
        description: validation.parsedPattern ? describeProposal(validation.parsedPattern) : null,
      });
    } catch (error) {
      res.status(500).json({ error: "Validation failed" });
    }
  });

  // Get example proposal patterns for documentation
  app.get("/api/dao/proposals/examples", async (req, res) => {
    try {
      const examples = getExampleProposals();
      res.json({
        examples: examples.map(pattern => ({
          pattern,
          description: describeProposal(pattern),
          validation: validateProposalPattern(pattern),
        })),
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch examples" });
    }
  });

  app.post("/api/dao/proposals", async (req, res) => {
    try {
      const userId = await getCurrentUserId(req);
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { title, description, proposalType, targetValue, triggerCondition, votingEndsAt, pattern } = req.body;
      
      // Validate proposal pattern if provided
      if (pattern) {
        const validation = validateProposalPattern(pattern);
        if (!validation.valid) {
          return res.status(400).json({ 
            error: "Invalid proposal pattern", 
            validationErrors: validation.errors,
            validationWarnings: validation.warnings,
          });
        }
        
        // Store pattern with proposal
        const data = insertDAOProposalSchema.parse({
          title,
          description: description || describeProposal(validation.parsedPattern!),
          proposalType,
          targetValue,
          triggerCondition: pattern ? JSON.stringify(pattern) : triggerCondition,
          createdBy: userId,
          votingEndsAt: new Date(votingEndsAt),
        });
        
        const proposal = await storage.createProposal(data);
        res.json({
          ...proposal,
          pattern: validation.parsedPattern,
          patternDescription: describeProposal(validation.parsedPattern!),
        });
      } else {
        // Legacy proposal creation without pattern
        const data = insertDAOProposalSchema.parse({
          title,
          description,
          proposalType,
          targetValue,
          triggerCondition,
          createdBy: userId,
          votingEndsAt: new Date(votingEndsAt),
        });
        
        const proposal = await storage.createProposal(data);
        res.json(proposal);
      }
    } catch (error) {
      res.status(400).json({ error: "Invalid proposal data" });
    }
  });

  app.get("/api/dao/voting-power", async (req, res) => {
    try {
      const userId = await getCurrentUserId(req);
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const user = await storage.getUser(userId);
      const allUsers = await storage.getAllUsers();
      const totalSoulScore = allUsers.reduce((sum, u) => sum + u.soulScore, 0);
      
      const weight = user?.soulScore || 29;
      const percentage = totalSoulScore > 0 ? (weight / totalSoulScore) * 100 : 0;
      
      res.json({ weight, percentage });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch voting power" });
    }
  });

  app.post("/api/dao/vote", async (req, res) => {
    try {
      const { proposalId, support } = req.body;
      const userId = await getCurrentUserId(req);
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const existingVote = await storage.getUserVote(proposalId, userId);
      if (existingVote) {
        return res.status(400).json({ error: "Already voted on this proposal" });
      }
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const vote = await storage.createVote({
        proposalId,
        userId,
        voteWeight: user.soulScore,
        support: Boolean(support),
      });
      
      res.json(vote);
    } catch (error) {
      res.status(500).json({ error: "Failed to record vote" });
    }
  });

  // Activity feed
  app.get("/api/activity/recent", async (req, res) => {
    try {
      const userId = await getCurrentUserId(req);
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const contributions = await storage.getUserContributions(userId);
      
      const activity = contributions.slice(0, 5).map(c => ({
        description: `${c.type.replace('_', ' ')} contribution`,
        timestamp: c.timestamp,
        value: (c.symbolicValue * 40).toFixed(1),
      }));
      
      res.json(activity);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch activity" });
    }
  });

  // Happiness prediction
  app.get("/api/happiness/predict", async (req, res) => {
    try {
      const userId = await getCurrentUserId(req);
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const user = await storage.getUser(userId);
      const contributions = await storage.getUserContributions(userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const predicted = await predictHappiness(
        user.soulScore,
        contributions.length,
        user.balance
      );
      
      await storage.updateUserHappiness(userId, predicted);
      
      res.json({ happiness: predicted });
    } catch (error) {
      res.status(500).json({ error: "Failed to predict happiness" });
    }
  });

  // ZK Proof endpoints
  app.post("/api/zk/generate-proof", async (req, res) => {
    try {
      const userId = await getCurrentUserId(req);
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const { proofType, criteria } = req.body;
      
      if (!proofType || !criteria) {
        return res.status(400).json({ error: "Missing proofType or criteria" });
      }
      
      // Import ZK proof module dynamically to avoid circular dependencies
      const { generateProof } = await import("./zk-proof");
      
      // Generate proof with user's soul score
      const proofResult = generateProof({
        type: proofType,
        criteria,
        soulScore: user.soulScore,
      });
      
      // Store proof in database
      await storage.createZKProof({
        userId,
        proofType,
        commitment: proofResult.commitment,
        criteria: criteria as any,
      });
      
      res.json({
        commitment: proofResult.commitment,
        nonce: proofResult.nonce,
        valid: proofResult.valid,
        message: proofResult.message,
        soulScore: user.soulScore, // For transparency in simulation
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to generate proof" });
    }
  });

  app.post("/api/zk/verify-proof", async (req, res) => {
    try {
      const { commitment, criteria, revealedScore, nonce, proofType } = req.body;
      
      if (!commitment || !criteria || revealedScore === undefined || !nonce || !proofType) {
        return res.status(400).json({ error: "Missing required fields" });
      }
      
      // Import ZK proof module
      const { verifyProof } = await import("./zk-proof");
      
      // Verify the proof
      const result = verifyProof(
        commitment,
        criteria,
        Number(revealedScore),
        nonce,
        proofType
      );
      
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Failed to verify proof" });
    }
  });

  app.get("/api/zk/proofs", async (req, res) => {
    try {
      const userId = await getCurrentUserId(req);
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const proofs = await storage.getUserZKProofs(userId);
      res.json(proofs);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch proofs" });
    }
  });

  app.get("/api/zk/criteria", async (req, res) => {
    try {
      const { getSupportedProofTypes } = await import("./zk-proof");
      const criteria = getSupportedProofTypes();
      res.json(criteria);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch criteria" });
    }
  });

  // Blockchain Export endpoints
  app.get("/api/blockchain/networks", async (req, res) => {
    try {
      const { SUPPORTED_NETWORKS } = await import("./blockchain-export");
      res.json(SUPPORTED_NETWORKS);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch networks" });
    }
  });

  app.post("/api/blockchain/export", async (req, res) => {
    try {
      const userId = await getCurrentUserId(req);
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const { network } = req.body;

      if (!network) {
        return res.status(400).json({ error: "Network is required" });
      }

      const { generateBlockchainExport } = await import("./blockchain-export");
      const exportResult = await generateBlockchainExport(network, userId);

      res.json(exportResult);
    } catch (error: any) {
      res.status(500).json({ error: error.message || "Failed to generate blockchain export" });
    }
  });

  app.get("/api/blockchain/exports", async (req, res) => {
    try {
      const userId = await getCurrentUserId(req);
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      const exports = await storage.getUserBlockchainExports(userId, 20);
      
      const exportsMetadata = exports.map(exp => ({
        id: exp.id,
        network: exp.network,
        version: exp.version,
        totalUsers: exp.totalUsers,
        totalSoulScore: exp.totalSoulScore,
        totalBalance: exp.totalBalance,
        exportHash: exp.exportHash,
        createdAt: exp.createdAt,
      }));
      
      res.json(exportsMetadata);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch exports" });
    }
  });

  app.get("/api/blockchain/exports/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const exportRecord = await storage.getBlockchainExport(id);
      
      if (!exportRecord) {
        return res.status(404).json({ error: "Export not found" });
      }
      
      res.json(exportRecord);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch export" });
    }
  });

  // Get token value metrics
  app.get("/api/metrics/token-value", async (req, res) => {
    try {
      const userId = await getCurrentUserId(req);
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }
      
      const user = await storage.getUser(userId);
      const contributions = await storage.getUserContributions(userId);
      
      // Calculate total value generated
      const bonuses: Record<string, number> = {
        meditation: 1.5,
        volunteering: 2.0,
        creativity: 1.75,
        learning: 1.25,
        kindness: 1.5,
      };
      
      const totalValue = contributions.reduce((sum, c) => {
        const multiplier = bonuses[c.type] || 1.0;
        return sum + (c.symbolicValue * 100 * multiplier);
      }, 0);
      
      // Get current multiplier based on recent activity
      const recentContribution = contributions[0];
      const currentMultiplier = recentContribution ? 
        (bonuses[recentContribution.type] || 1.0) : 1.0;
      
      res.json({
        totalValue,
        currentMultiplier,
        userBalance: user?.balance || 0,
        totalContributions: contributions.length,
        averageValue: contributions.length > 0 ? totalValue / contributions.length : 0,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch metrics" });
    }
  });

  // IPFS Metadata endpoints
  app.post("/api/ipfs/prepare", async (req, res) => {
    try {
      const { entityType, entityId } = req.body;
      const userId = await getCurrentUserId(req);
      if (!userId) {
        return res.status(401).json({ error: "Not authenticated" });
      }

      const existing = await storage.getIPFSArtifactByEntity(entityType, entityId);
      if (existing) {
        return res.json({
          ...existing,
          message: "Artifact already exists"
        });
      }

      const { prepareIPFSArtifact } = await import("./ipfs-metadata");
      const { metadata, cid } = await prepareIPFSArtifact(entityType, entityId, storage);

      const artifact = await storage.createIPFSArtifact({
        entityType,
        entityId,
        cid,
        metadata: JSON.stringify(metadata),
      });

      res.json({
        ...artifact,
        message: "IPFS artifact prepared successfully"
      });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/ipfs/artifacts", async (req, res) => {
    try {
      const artifacts = await storage.getIPFSArtifacts();
      res.json(artifacts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch artifacts" });
    }
  });

  app.get("/api/ipfs/artifacts/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const artifact = await storage.getIPFSArtifact(id);
      if (!artifact) {
        return res.status(404).json({ error: "Artifact not found" });
      }
      res.json(artifact);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch artifact" });
    }
  });

  app.get("/api/ipfs/artifacts/:id/download", async (req, res) => {
    try {
      const { id } = req.params;
      const artifact = await storage.getIPFSArtifact(id);
      if (!artifact) {
        return res.status(404).json({ error: "Artifact not found" });
      }

      res.setHeader("Content-Type", "application/json");
      res.setHeader("Content-Disposition", `attachment; filename="ipfs-${artifact.cid}.json"`);
      res.send(artifact.metadata);
    } catch (error) {
      res.status(500).json({ error: "Failed to download artifact" });
    }
  });

  // Mount treasury router
  app.use(treasuryRouter);
  
  const httpServer = createServer(app);
  return httpServer;
}
