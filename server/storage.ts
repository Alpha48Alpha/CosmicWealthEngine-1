import {
  type User,
  type InsertUser,
  type Contribution,
  type InsertContribution,
  type Redistribution,
  type RedistributionPayout,
  type DAOProposal,
  type InsertDAOProposal,
  type DAOVote,
  type InsertDAOVote,
  type PoolContribution,
  type InsertPoolContribution,
  type Event,
  type InsertEvent,
  type HappinessPrediction,
  type InsertHappinessPrediction,
  type ZKCommitment,
  type InsertZKCommitment,
  type BlockchainExport,
  type InsertBlockchainExport,
  type IPFSArtifact,
  type InsertIPFSArtifact,
  type ZKProof,
  type InsertZKProof,
  type WithdrawalHistory,
  type InsertWithdrawalHistory,
  type Deposit,
  type InsertDeposit,
  users,
  contributions,
  redistributions,
  redistributionPayouts,
  daoProposals,
  daoVotes,
  poolContributions,
  events,
  happinessPredictions,
  zkCommitments,
  blockchainExports,
  ipfsArtifacts,
  zkProofs,
  withdrawalHistory,
  deposits,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";
import bcrypt from "bcrypt";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, data: Partial<User>): Promise<void>;
  updateUserSoulScore(id: string, soulScore: number, spiritualContribution: number): Promise<void>;
  updateUserBalance(id: string, balance: number): Promise<void>;
  updateUserHappiness(id: string, happinessScore: number): Promise<void>;
  getAllUsers(): Promise<User[]>;

  // Contribution operations
  createContribution(contribution: InsertContribution): Promise<Contribution>;
  getUserContributions(userId: string): Promise<Contribution[]>;
  getRecentContributions(limit?: number): Promise<Contribution[]>;

  // Redistribution operations
  createRedistribution(data: Omit<Redistribution, 'id'>): Promise<Redistribution>;
  getLatestRedistribution(): Promise<Redistribution | undefined>;
  getRedistributionHistory(limit?: number): Promise<Redistribution[]>;
  createRedistributionPayout(payout: Omit<RedistributionPayout, 'id'>): Promise<RedistributionPayout>;
  getRedistributionPayouts(redistributionId: string): Promise<RedistributionPayout[]>;

  // DAO operations
  createProposal(proposal: InsertDAOProposal): Promise<DAOProposal>;
  getProposal(id: string): Promise<DAOProposal | undefined>;
  getAllProposals(): Promise<DAOProposal[]>;
  updateProposalStatus(id: string, status: string, executed: boolean): Promise<void>;
  createVote(vote: InsertDAOVote): Promise<DAOVote>;
  getProposalVotes(proposalId: string): Promise<DAOVote[]>;
  getUserVote(proposalId: string, userId: string): Promise<DAOVote | undefined>;

  // Pool operations
  createPoolContribution(contribution: InsertPoolContribution): Promise<PoolContribution>;
  getAllPoolContributions(): Promise<PoolContribution[]>;
  getTotalPool(): Promise<number>;

  // Event log operations
  createEvent(event: InsertEvent): Promise<Event>;
  getRecentEvents(limit?: number): Promise<Event[]>;
  getUserEvents(userId: string, limit?: number): Promise<Event[]>;

  // AI Happiness Prediction operations
  createPrediction(prediction: InsertHappinessPrediction): Promise<HappinessPrediction>;
  getUserPredictions(userId: string, limit?: number): Promise<HappinessPrediction[]>;
  updatePredictionFeedback(id: string, actualFeedback: number): Promise<void>;
  getLatestPrediction(userId: string): Promise<HappinessPrediction | undefined>;

  // Zero-Knowledge Proof operations
  createZKCommitment(commitment: InsertZKCommitment): Promise<ZKCommitment>;
  getZKCommitment(id: string): Promise<ZKCommitment | undefined>;
  updateZKVerification(id: string, challengeHash: string, responseHash: string, verified: boolean): Promise<void>;
  getUserZKCommitments(userId: string): Promise<ZKCommitment[]>;

  // ZK Proof operations (for soul score verification)
  createZKProof(data: InsertZKProof): Promise<ZKProof>;
  getUserZKProofs(userId: string): Promise<ZKProof[]>;
  getZKProof(id: string): Promise<ZKProof | undefined>;
  getAllZKProofs(): Promise<ZKProof[]>;

  // Blockchain Export operations
  createBlockchainExport(exportData: InsertBlockchainExport): Promise<BlockchainExport>;
  getBlockchainExports(limit?: number): Promise<BlockchainExport[]>;
  getUserBlockchainExports(userId: string, limit?: number): Promise<BlockchainExport[]>;
  getBlockchainExport(id: string): Promise<BlockchainExport | undefined>;
  getAllBlockchainExports(): Promise<BlockchainExport[]>;

  // IPFS Artifact operations
  createIPFSArtifact(artifact: InsertIPFSArtifact): Promise<IPFSArtifact>;
  getIPFSArtifact(id: string): Promise<IPFSArtifact | undefined>;
  getIPFSArtifacts(): Promise<IPFSArtifact[]>;
  getIPFSArtifactByEntity(entityType: string, entityId: string): Promise<IPFSArtifact | undefined>;
  updateIPFSPin(id: string, cid: string): Promise<void>;
  getUnpinnedArtifacts(limit?: number): Promise<IPFSArtifact[]>;
  getContribution(id: string): Promise<Contribution | undefined>;

  // Withdrawal History operations
  createWithdrawalHistory(data: InsertWithdrawalHistory): Promise<WithdrawalHistory>;
  getWithdrawalHistory(userId: string): Promise<WithdrawalHistory[]>;
  updateWithdrawalStatus(id: string, status: string, txHash?: string): Promise<void>;
  
  // Deposits
  createDeposit(data: InsertDeposit): Promise<Deposit>;
  getDeposits(userId: string): Promise<Deposit[]>;
  getAllDeposits(): Promise<Deposit[]>;
  updateDepositStatus(id: string, status: string, txHash?: string): Promise<void>;
  getTotalDeposited(userId: string): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    // Hash password before storing
    const hashedPassword = await bcrypt.hash(insertUser.password, 10);
    const [user] = await db
      .insert(users)
      .values({
        ...insertUser,
        password: hashedPassword,
      })
      .returning();
    return user;
  }

  async updateUser(id: string, data: Partial<User>): Promise<void> {
    // Remove id from the update data to prevent accidentally changing it
    const { id: _, ...updateData } = data;
    
    // If password is being updated, hash it first
    if (updateData.password) {
      updateData.password = await bcrypt.hash(updateData.password, 10);
    }
    
    await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, id));
  }

  async updateUserSoulScore(id: string, soulScore: number, spiritualContribution: number): Promise<void> {
    await db
      .update(users)
      .set({ soulScore, spiritualContribution })
      .where(eq(users.id, id));
  }

  async updateUserBalance(id: string, balance: number): Promise<void> {
    await db.update(users).set({ balance }).where(eq(users.id, id));
  }

  async updateUserHappiness(id: string, happinessScore: number): Promise<void> {
    await db.update(users).set({ happinessScore }).where(eq(users.id, id));
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  // Contribution operations
  async createContribution(contribution: InsertContribution): Promise<Contribution> {
    const [created] = await db.insert(contributions).values(contribution).returning();
    return created;
  }

  async getUserContributions(userId: string): Promise<Contribution[]> {
    return await db
      .select()
      .from(contributions)
      .where(eq(contributions.userId, userId))
      .orderBy(desc(contributions.timestamp));
  }

  async getRecentContributions(limit: number = 10): Promise<Contribution[]> {
    return await db
      .select()
      .from(contributions)
      .orderBy(desc(contributions.timestamp))
      .limit(limit);
  }

  // Redistribution operations
  async createRedistribution(data: Omit<Redistribution, 'id'>): Promise<Redistribution> {
    const [redistribution] = await db.insert(redistributions).values(data).returning();
    return redistribution;
  }

  async getLatestRedistribution(): Promise<Redistribution | undefined> {
    const [latest] = await db
      .select()
      .from(redistributions)
      .orderBy(desc(redistributions.executedAt))
      .limit(1);
    return latest || undefined;
  }

  async getRedistributionHistory(limit: number = 10): Promise<Redistribution[]> {
    return await db
      .select()
      .from(redistributions)
      .orderBy(desc(redistributions.executedAt))
      .limit(limit);
  }

  async createRedistributionPayout(payout: Omit<RedistributionPayout, 'id'>): Promise<RedistributionPayout> {
    const [created] = await db.insert(redistributionPayouts).values(payout).returning();
    return created;
  }

  async getRedistributionPayouts(redistributionId: string): Promise<RedistributionPayout[]> {
    return await db
      .select()
      .from(redistributionPayouts)
      .where(eq(redistributionPayouts.redistributionId, redistributionId));
  }

  // DAO operations
  async createProposal(proposal: InsertDAOProposal): Promise<DAOProposal> {
    const [created] = await db.insert(daoProposals).values(proposal).returning();
    return created;
  }

  async getProposal(id: string): Promise<DAOProposal | undefined> {
    const [proposal] = await db.select().from(daoProposals).where(eq(daoProposals.id, id));
    return proposal || undefined;
  }

  async getAllProposals(): Promise<DAOProposal[]> {
    return await db
      .select()
      .from(daoProposals)
      .orderBy(desc(daoProposals.createdAt));
  }

  async updateProposalStatus(id: string, status: string, executed: boolean): Promise<void> {
    await db
      .update(daoProposals)
      .set({ status, executed })
      .where(eq(daoProposals.id, id));
  }

  async createVote(vote: InsertDAOVote): Promise<DAOVote> {
    const [created] = await db.insert(daoVotes).values(vote).returning();
    return created;
  }

  async getProposalVotes(proposalId: string): Promise<DAOVote[]> {
    return await db
      .select()
      .from(daoVotes)
      .where(eq(daoVotes.proposalId, proposalId));
  }

  async getUserVote(proposalId: string, userId: string): Promise<DAOVote | undefined> {
    const [vote] = await db
      .select()
      .from(daoVotes)
      .where(and(eq(daoVotes.proposalId, proposalId), eq(daoVotes.userId, userId)));
    return vote || undefined;
  }

  // Pool operations
  async createPoolContribution(contribution: InsertPoolContribution): Promise<PoolContribution> {
    const [created] = await db.insert(poolContributions).values(contribution).returning();
    return created;
  }

  async getAllPoolContributions(): Promise<PoolContribution[]> {
    return await db.select().from(poolContributions);
  }

  async getTotalPool(): Promise<number> {
    const contributionsData = await db.select().from(poolContributions);
    const totalIn = contributionsData.reduce((sum, c) => sum + c.amount, 0);

    const payoutsData = await db.select().from(redistributionPayouts);
    const totalOut = payoutsData.reduce((sum, p) => sum + p.payout, 0);

    return Math.max(0, totalIn - totalOut);
  }

  // Event log operations
  async createEvent(event: InsertEvent): Promise<Event> {
    const [created] = await db.insert(events).values(event).returning();
    return created;
  }

  async getRecentEvents(limit: number = 50): Promise<Event[]> {
    return await db
      .select()
      .from(events)
      .orderBy(desc(events.timestamp))
      .limit(limit);
  }

  async getUserEvents(userId: string, limit: number = 50): Promise<Event[]> {
    return await db
      .select()
      .from(events)
      .where(eq(events.userId, userId))
      .orderBy(desc(events.timestamp))
      .limit(limit);
  }

  // AI Happiness Prediction operations
  async createPrediction(prediction: InsertHappinessPrediction): Promise<HappinessPrediction> {
    const [created] = await db.insert(happinessPredictions).values(prediction).returning();
    return created;
  }

  async getUserPredictions(userId: string, limit: number = 10): Promise<HappinessPrediction[]> {
    return await db
      .select()
      .from(happinessPredictions)
      .where(eq(happinessPredictions.userId, userId))
      .orderBy(desc(happinessPredictions.createdAt))
      .limit(limit);
  }

  async updatePredictionFeedback(id: string, actualFeedback: number): Promise<void> {
    const [prediction] = await db
      .select()
      .from(happinessPredictions)
      .where(eq(happinessPredictions.id, id));

    if (prediction) {
      const predictionError = Math.abs(prediction.predictedHappiness - actualFeedback);
      await db
        .update(happinessPredictions)
        .set({
          actualFeedback,
          predictionError,
          feedbackAt: new Date(),
        })
        .where(eq(happinessPredictions.id, id));
    }
  }

  async getLatestPrediction(userId: string): Promise<HappinessPrediction | undefined> {
    const [latest] = await db
      .select()
      .from(happinessPredictions)
      .where(eq(happinessPredictions.userId, userId))
      .orderBy(desc(happinessPredictions.createdAt))
      .limit(1);
    return latest || undefined;
  }

  // Zero-Knowledge Proof operations
  async createZKCommitment(commitment: InsertZKCommitment): Promise<ZKCommitment> {
    const [created] = await db.insert(zkCommitments).values(commitment).returning();
    return created;
  }

  async getZKCommitment(id: string): Promise<ZKCommitment | undefined> {
    const [commitment] = await db
      .select()
      .from(zkCommitments)
      .where(eq(zkCommitments.id, id));
    return commitment || undefined;
  }

  async updateZKVerification(
    id: string,
    challengeHash: string,
    responseHash: string,
    verified: boolean
  ): Promise<void> {
    await db
      .update(zkCommitments)
      .set({
        challengeHash,
        responseHash,
        verified,
        verifiedAt: verified ? new Date() : null,
      })
      .where(eq(zkCommitments.id, id));
  }

  async getUserZKCommitments(userId: string): Promise<ZKCommitment[]> {
    return await db
      .select()
      .from(zkCommitments)
      .where(eq(zkCommitments.userId, userId))
      .orderBy(desc(zkCommitments.createdAt));
  }

  // ZK Proof operations (for soul score verification)
  async createZKProof(data: InsertZKProof): Promise<ZKProof> {
    const [created] = await db.insert(zkProofs).values(data).returning();
    return created;
  }

  async getUserZKProofs(userId: string): Promise<ZKProof[]> {
    return await db
      .select()
      .from(zkProofs)
      .where(eq(zkProofs.userId, userId))
      .orderBy(desc(zkProofs.createdAt));
  }

  async getZKProof(id: string): Promise<ZKProof | undefined> {
    const [proof] = await db
      .select()
      .from(zkProofs)
      .where(eq(zkProofs.id, id));
    return proof || undefined;
  }

  async getAllZKProofs(): Promise<ZKProof[]> {
    return await db
      .select()
      .from(zkProofs)
      .orderBy(desc(zkProofs.createdAt));
  }

  // Blockchain Export operations
  async createBlockchainExport(exportData: InsertBlockchainExport): Promise<BlockchainExport> {
    const [created] = await db.insert(blockchainExports).values(exportData).returning();
    return created;
  }

  async getBlockchainExports(limit: number = 10): Promise<BlockchainExport[]> {
    return await db
      .select()
      .from(blockchainExports)
      .orderBy(desc(blockchainExports.createdAt))
      .limit(limit);
  }

  async getUserBlockchainExports(userId: string, limit: number = 10): Promise<BlockchainExport[]> {
    return await db
      .select()
      .from(blockchainExports)
      .where(eq(blockchainExports.exportedBy, userId))
      .orderBy(desc(blockchainExports.createdAt))
      .limit(limit);
  }

  async getBlockchainExport(id: string): Promise<BlockchainExport | undefined> {
    const [exportRecord] = await db
      .select()
      .from(blockchainExports)
      .where(eq(blockchainExports.id, id));
    return exportRecord || undefined;
  }

  async getAllBlockchainExports(): Promise<BlockchainExport[]> {
    return await db
      .select()
      .from(blockchainExports)
      .orderBy(desc(blockchainExports.createdAt));
  }

  // IPFS Artifact operations
  async createIPFSArtifact(artifact: InsertIPFSArtifact): Promise<IPFSArtifact> {
    const [created] = await db.insert(ipfsArtifacts).values(artifact).returning();
    return created;
  }

  async getIPFSArtifact(id: string): Promise<IPFSArtifact | undefined> {
    const [artifact] = await db
      .select()
      .from(ipfsArtifacts)
      .where(eq(ipfsArtifacts.id, id));
    return artifact || undefined;
  }

  async updateIPFSPin(id: string, cid: string): Promise<void> {
    await db
      .update(ipfsArtifacts)
      .set({
        cid,
        pinned: true,
        pinnedAt: new Date(),
      })
      .where(eq(ipfsArtifacts.id, id));
  }

  async getUnpinnedArtifacts(limit: number = 10): Promise<IPFSArtifact[]> {
    return await db
      .select()
      .from(ipfsArtifacts)
      .where(eq(ipfsArtifacts.pinned, false))
      .limit(limit);
  }

  async getIPFSArtifacts(): Promise<IPFSArtifact[]> {
    return await db
      .select()
      .from(ipfsArtifacts)
      .orderBy(desc(ipfsArtifacts.createdAt));
  }

  async getIPFSArtifactByEntity(entityType: string, entityId: string): Promise<IPFSArtifact | undefined> {
    const [artifact] = await db
      .select()
      .from(ipfsArtifacts)
      .where(and(eq(ipfsArtifacts.entityType, entityType), eq(ipfsArtifacts.entityId, entityId)));
    return artifact || undefined;
  }

  async getContribution(id: string): Promise<Contribution | undefined> {
    const [contribution] = await db
      .select()
      .from(contributions)
      .where(eq(contributions.id, id));
    return contribution || undefined;
  }

  // Withdrawal History operations
  async createWithdrawalHistory(data: InsertWithdrawalHistory): Promise<WithdrawalHistory> {
    const [created] = await db.insert(withdrawalHistory).values(data).returning();
    return created;
  }

  async getWithdrawalHistory(userId: string): Promise<WithdrawalHistory[]> {
    return await db
      .select()
      .from(withdrawalHistory)
      .where(eq(withdrawalHistory.userId, userId))
      .orderBy(desc(withdrawalHistory.createdAt));
  }

  async updateWithdrawalStatus(id: string, status: string, txHash?: string): Promise<void> {
    const updateData: any = {
      status,
    };
    
    if (txHash) {
      updateData.txHash = txHash;
    }
    
    if (status === "confirmed") {
      updateData.confirmedAt = new Date();
    }
    
    await db
      .update(withdrawalHistory)
      .set(updateData)
      .where(eq(withdrawalHistory.id, id));
  }
  
  // Deposit operations
  async createDeposit(data: InsertDeposit): Promise<Deposit> {
    const [deposit] = await db.insert(deposits).values(data).returning();
    
    // Auto-credit to user balance if confirmed
    if (data.status === "confirmed" && !data.creditedToBalance) {
      const user = await this.getUser(data.userId);
      if (user) {
        await this.updateUserBalance(data.userId, user.balance + data.amount);
        await db.update(deposits)
          .set({ creditedToBalance: true })
          .where(eq(deposits.id, deposit.id));
      }
    }
    
    return deposit;
  }
  
  async getDeposits(userId: string): Promise<Deposit[]> {
    return db.select().from(deposits)
      .where(eq(deposits.userId, userId))
      .orderBy(desc(deposits.createdAt));
  }
  
  async getAllDeposits(): Promise<Deposit[]> {
    return db.select().from(deposits)
      .orderBy(desc(deposits.createdAt));
  }
  
  async updateDepositStatus(id: string, status: string, txHash?: string): Promise<void> {
    const updateData: any = { status };
    if (txHash) updateData.txHash = txHash;
    if (status === "confirmed") {
      updateData.confirmedAt = new Date();
      
      // Auto-credit balance
      const [deposit] = await db.select().from(deposits).where(eq(deposits.id, id));
      if (deposit && !deposit.creditedToBalance) {
        const user = await this.getUser(deposit.userId);
        if (user) {
          await this.updateUserBalance(deposit.userId, user.balance + deposit.amount);
          updateData.creditedToBalance = true;
        }
      }
    }
    
    await db.update(deposits).set(updateData).where(eq(deposits.id, id));
  }
  
  async getTotalDeposited(userId: string): Promise<number> {
    const result = await db.select({
      total: sql<number>`COALESCE(SUM(${deposits.amount}), 0)::real`
    }).from(deposits)
      .where(and(
        eq(deposits.userId, userId),
        eq(deposits.status, "confirmed")
      ));
    return result[0]?.total || 0;
  }
}

export const storage = new DatabaseStorage();
