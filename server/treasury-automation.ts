import express, { Request, Response } from 'express';
import { z } from 'zod';
import { encodeDistribute, encodeConfigureWellbeing, decodeProposal, encodeGenericFunction } from './abi-encoder';

const router = express.Router();

// Batch proposal schema
const batchProposalSchema = z.object({
  targets: z.array(z.string()),
  values: z.array(z.string()),
  signatures: z.array(z.string()),
  calldatas: z.array(z.string()),
  description: z.string(),
});

// Treasury rule schema
const treasuryRuleSchema = z.object({
  ruleType: z.enum(['balance_threshold', 'time_based', 'vote_threshold']),
  conditions: z.object({
    tokenAddress: z.string().optional(),
    threshold: z.string().optional(),
    schedule: z.string().optional(),
    votePercentage: z.number().optional(),
  }),
  actions: z.array(z.object({
    target: z.string(),
    signature: z.string(),
    params: z.any(),
  })),
  description: z.string(),
});

// In-memory storage for proposals and rules (replace with database in production)
const proposals = new Map<string, any>();
const automationRules = new Map<string, any>();

// Create batch proposal
router.post("/api/treasury/proposals/batch", async (req: Request, res: Response) => {
  try {
    const proposal = batchProposalSchema.parse(req.body);
    
    // Generate proper calldatas if needed
    const enhancedCalldatas = proposal.calldatas.map((data, index) => {
      if (data === "0x" || data === "") {
        // Auto-encode based on signature
        const sig = proposal.signatures[index];
        if (sig.includes("distribute")) {
          // Example encoding - would need actual params from a form
          return encodeDistribute(
            "0x1234567890123456789012345678901234567890", // Token address
            "0x0987654321098765432109876543210987654321", // Recipient
            "5000"
          );
        } else if (sig.includes("configure")) {
          return encodeConfigureWellbeing(200, "1000", "2000");
        } else {
          // Try generic encoding
          return encodeGenericFunction(sig, []);
        }
      }
      return data;
    });
    
    // Store proposal with unique ID
    const proposalId = `proposal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const proposalData = {
      id: proposalId,
      ...proposal,
      calldatas: enhancedCalldatas,
      createdAt: new Date().toISOString(),
      status: 'pending',
      votes: {
        for: 0,
        against: 0,
        abstain: 0,
      },
    };
    
    proposals.set(proposalId, proposalData);
    
    res.json({
      success: true,
      proposalId,
      proposal: proposalData,
      message: "Batch proposal created successfully",
    });
  } catch (error) {
    console.error("Error creating batch proposal:", error);
    res.status(400).json({ error: "Invalid batch proposal" });
  }
});

// Get all proposals
router.get("/api/treasury/proposals", async (req: Request, res: Response) => {
  try {
    const allProposals = Array.from(proposals.values());
    res.json({
      proposals: allProposals,
      total: allProposals.length,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch proposals" });
  }
});

// Get specific proposal
router.get("/api/treasury/proposals/:id", async (req: Request, res: Response) => {
  try {
    const proposal = proposals.get(req.params.id);
    if (!proposal) {
      return res.status(404).json({ error: "Proposal not found" });
    }
    res.json(proposal);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch proposal" });
  }
});

// Encode calldata endpoint
router.post("/api/treasury/encode", async (req: Request, res: Response) => {
  try {
    const { functionName, params } = req.body;
    
    let encoded = "0x";
    
    switch (functionName) {
      case "distribute":
        encoded = encodeDistribute(params.token, params.recipient, params.amount);
        break;
      case "configure":
        encoded = encodeConfigureWellbeing(
          params.budgetBps,
          params.minReward,
          params.maxReward
        );
        break;
      default:
        // Try generic encoding with signature
        if (params.signature) {
          encoded = encodeGenericFunction(params.signature, params.args || []);
        } else {
          throw new Error("Unknown function");
        }
    }
    
    res.json({ 
      encoded, 
      functionName, 
      params,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Encoding error:", error);
    res.status(400).json({ error: "Encoding failed" });
  }
});

// Decode calldata endpoint
router.post("/api/treasury/decode", async (req: Request, res: Response) => {
  try {
    const { calldata, signature } = req.body;
    const decoded = decodeProposal(calldata, signature);
    
    if (!decoded) {
      throw new Error("Failed to decode calldata");
    }
    
    res.json({ 
      decoded,
      signature,
      calldata,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Decoding error:", error);
    res.status(400).json({ error: "Decoding failed" });
  }
});

// Create automation rule
router.post("/api/treasury/rules", async (req: Request, res: Response) => {
  try {
    const rule = treasuryRuleSchema.parse(req.body);
    
    const ruleId = `rule-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const ruleData = {
      id: ruleId,
      ...rule,
      createdAt: new Date().toISOString(),
      enabled: true,
      lastChecked: null,
      executionCount: 0,
    };
    
    automationRules.set(ruleId, ruleData);
    
    res.json({
      success: true,
      ruleId,
      rule: ruleData,
      message: "Automation rule created successfully",
    });
  } catch (error) {
    console.error("Error creating rule:", error);
    res.status(400).json({ error: "Invalid automation rule" });
  }
});

// Get all automation rules
router.get("/api/treasury/rules", async (req: Request, res: Response) => {
  try {
    const allRules = Array.from(automationRules.values());
    res.json({
      rules: allRules,
      total: allRules.length,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch rules" });
  }
});

// Toggle rule enabled status
router.patch("/api/treasury/rules/:id/toggle", async (req: Request, res: Response) => {
  try {
    const rule = automationRules.get(req.params.id);
    if (!rule) {
      return res.status(404).json({ error: "Rule not found" });
    }
    
    rule.enabled = !rule.enabled;
    automationRules.set(req.params.id, rule);
    
    res.json({
      success: true,
      rule,
      message: `Rule ${rule.enabled ? 'enabled' : 'disabled'}`,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to toggle rule" });
  }
});

// Simulate proposal execution
router.post("/api/treasury/proposals/:id/simulate", async (req: Request, res: Response) => {
  try {
    const proposal = proposals.get(req.params.id);
    if (!proposal) {
      return res.status(404).json({ error: "Proposal not found" });
    }
    
    // Simulate execution results
    const results = proposal.targets.map((target: string, index: number) => ({
      target,
      signature: proposal.signatures[index],
      calldata: proposal.calldatas[index],
      success: Math.random() > 0.2, // 80% success rate for simulation
      gasEstimate: Math.floor(50000 + Math.random() * 150000),
    }));
    
    res.json({
      proposalId: req.params.id,
      simulation: {
        results,
        totalGasEstimate: results.reduce((sum: number, r: any) => sum + r.gasEstimate, 0),
        allSuccessful: results.every((r: any) => r.success),
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    res.status(500).json({ error: "Simulation failed" });
  }
});

// Vote on proposal
router.post("/api/treasury/proposals/:id/vote", async (req: Request, res: Response) => {
  try {
    const { vote } = req.body; // 'for', 'against', 'abstain'
    const proposal = proposals.get(req.params.id);
    
    if (!proposal) {
      return res.status(404).json({ error: "Proposal not found" });
    }
    
    if (!['for', 'against', 'abstain'].includes(vote)) {
      return res.status(400).json({ error: "Invalid vote type" });
    }
    
    // Increment vote count
    proposal.votes[vote]++;
    proposals.set(req.params.id, proposal);
    
    res.json({
      success: true,
      proposalId: req.params.id,
      votes: proposal.votes,
      message: `Vote cast successfully: ${vote}`,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to cast vote" });
  }
});

// Execute proposal (mock execution)
router.post("/api/treasury/proposals/:id/execute", async (req: Request, res: Response) => {
  try {
    const proposal = proposals.get(req.params.id);
    if (!proposal) {
      return res.status(404).json({ error: "Proposal not found" });
    }
    
    if (proposal.status !== 'pending') {
      return res.status(400).json({ error: `Proposal is already ${proposal.status}` });
    }
    
    // Check if proposal has enough votes (mock validation)
    const totalVotes = proposal.votes.for + proposal.votes.against + proposal.votes.abstain;
    const approvalRate = totalVotes > 0 ? proposal.votes.for / totalVotes : 0;
    
    if (approvalRate < 0.5) {
      return res.status(400).json({ 
        error: "Proposal does not have enough support",
        approvalRate,
      });
    }
    
    // Mark as executed
    proposal.status = 'executed';
    proposal.executedAt = new Date().toISOString();
    proposals.set(req.params.id, proposal);
    
    res.json({
      success: true,
      proposalId: req.params.id,
      status: 'executed',
      message: "Proposal executed successfully",
      transactionHash: `0x${Math.random().toString(16).substr(2, 64)}`, // Mock tx hash
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to execute proposal" });
  }
});

// Treasury statistics endpoint
router.get("/api/treasury/stats", async (req: Request, res: Response) => {
  try {
    const allProposals = Array.from(proposals.values());
    const allRules = Array.from(automationRules.values());
    
    const stats = {
      proposals: {
        total: allProposals.length,
        pending: allProposals.filter(p => p.status === 'pending').length,
        executed: allProposals.filter(p => p.status === 'executed').length,
        rejected: allProposals.filter(p => p.status === 'rejected').length,
      },
      rules: {
        total: allRules.length,
        enabled: allRules.filter(r => r.enabled).length,
        disabled: allRules.filter(r => !r.enabled).length,
      },
      treasury: {
        balance: "1000000", // Mock balance
        token: "MTT", // Mock token
        lastActivity: new Date().toISOString(),
      },
    };
    
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

export { router as treasuryRouter };