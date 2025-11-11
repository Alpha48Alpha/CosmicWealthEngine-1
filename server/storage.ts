import { type User, type InsertUser, type Contribution, type InsertContribution, type Redistribution, type RedistributionPayout, type DAOProposal, type InsertDAOProposal, type DAOVote, type InsertDAOVote, type PoolContribution, type InsertPoolContribution } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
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
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private contributions: Map<string, Contribution>;
  private redistributions: Map<string, Redistribution>;
  private redistributionPayouts: Map<string, RedistributionPayout>;
  private daoProposals: Map<string, DAOProposal>;
  private daoVotes: Map<string, DAOVote>;
  private poolContributions: Map<string, PoolContribution>;
  private lastRedistribution: Date;
  private currentCycle: number;

  constructor() {
    this.users = new Map();
    this.contributions = new Map();
    this.redistributions = new Map();
    this.redistributionPayouts = new Map();
    this.daoProposals = new Map();
    this.daoVotes = new Map();
    this.poolContributions = new Map();
    this.lastRedistribution = new Date();
    this.currentCycle = 0;
    
    // Create a default user for testing
    const defaultUser: User = {
      id: "default-user",
      username: "CosmicPioneer",
      password: "hashed_password",
      soulScore: 42,
      balance: 125.50,
      spiritualContribution: 0.325,
      happinessScore: 75,
    };
    this.users.set(defaultUser.id, defaultUser);
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { 
      ...insertUser, 
      id,
      soulScore: 29,
      balance: 0,
      spiritualContribution: 0,
      happinessScore: 50,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUserSoulScore(id: string, soulScore: number, spiritualContribution: number): Promise<void> {
    const user = this.users.get(id);
    if (user) {
      user.soulScore = soulScore;
      user.spiritualContribution = spiritualContribution;
      this.users.set(id, user);
    }
  }

  async updateUserBalance(id: string, balance: number): Promise<void> {
    const user = this.users.get(id);
    if (user) {
      user.balance = balance;
      this.users.set(id, user);
    }
  }

  async updateUserHappiness(id: string, happinessScore: number): Promise<void> {
    const user = this.users.get(id);
    if (user) {
      user.happinessScore = happinessScore;
      this.users.set(id, user);
    }
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  // Contribution operations
  async createContribution(insertContribution: InsertContribution): Promise<Contribution> {
    const id = randomUUID();
    const contribution: Contribution = {
      ...insertContribution,
      id,
      timestamp: new Date(),
    };
    this.contributions.set(id, contribution);
    return contribution;
  }

  async getUserContributions(userId: string): Promise<Contribution[]> {
    return Array.from(this.contributions.values())
      .filter(c => c.userId === userId)
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
  }

  async getRecentContributions(limit: number = 10): Promise<Contribution[]> {
    return Array.from(this.contributions.values())
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, limit);
  }

  // Redistribution operations
  async createRedistribution(data: Omit<Redistribution, 'id'>): Promise<Redistribution> {
    const id = randomUUID();
    const redistribution: Redistribution = { ...data, id };
    this.redistributions.set(id, redistribution);
    this.lastRedistribution = data.executedAt;
    this.currentCycle = data.cycleNumber;
    return redistribution;
  }

  async getLatestRedistribution(): Promise<Redistribution | undefined> {
    const redistributions = Array.from(this.redistributions.values());
    if (redistributions.length === 0) return undefined;
    return redistributions.sort((a, b) => b.executedAt.getTime() - a.executedAt.getTime())[0];
  }

  async getRedistributionHistory(limit: number = 10): Promise<Redistribution[]> {
    return Array.from(this.redistributions.values())
      .sort((a, b) => b.executedAt.getTime() - a.executedAt.getTime())
      .slice(0, limit);
  }

  async createRedistributionPayout(payout: Omit<RedistributionPayout, 'id'>): Promise<RedistributionPayout> {
    const id = randomUUID();
    const redistributionPayout: RedistributionPayout = { ...payout, id };
    this.redistributionPayouts.set(id, redistributionPayout);
    return redistributionPayout;
  }

  async getRedistributionPayouts(redistributionId: string): Promise<RedistributionPayout[]> {
    return Array.from(this.redistributionPayouts.values())
      .filter(p => p.redistributionId === redistributionId);
  }

  // DAO operations
  async createProposal(insertProposal: InsertDAOProposal): Promise<DAOProposal> {
    const id = randomUUID();
    const proposal: DAOProposal = {
      ...insertProposal,
      id,
      status: "active",
      createdAt: new Date(),
      executed: false,
    };
    this.daoProposals.set(id, proposal);
    return proposal;
  }

  async getProposal(id: string): Promise<DAOProposal | undefined> {
    return this.daoProposals.get(id);
  }

  async getAllProposals(): Promise<DAOProposal[]> {
    return Array.from(this.daoProposals.values())
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async updateProposalStatus(id: string, status: string, executed: boolean): Promise<void> {
    const proposal = this.daoProposals.get(id);
    if (proposal) {
      proposal.status = status;
      proposal.executed = executed;
      this.daoProposals.set(id, proposal);
    }
  }

  async createVote(insertVote: InsertDAOVote): Promise<DAOVote> {
    const id = randomUUID();
    const vote: DAOVote = {
      ...insertVote,
      id,
      votedAt: new Date(),
    };
    this.daoVotes.set(id, vote);
    return vote;
  }

  async getProposalVotes(proposalId: string): Promise<DAOVote[]> {
    return Array.from(this.daoVotes.values())
      .filter(v => v.proposalId === proposalId);
  }

  async getUserVote(proposalId: string, userId: string): Promise<DAOVote | undefined> {
    return Array.from(this.daoVotes.values())
      .find(v => v.proposalId === proposalId && v.userId === userId);
  }

  // Pool operations
  async createPoolContribution(insertContribution: InsertPoolContribution): Promise<PoolContribution> {
    const id = randomUUID();
    const contribution: PoolContribution = {
      ...insertContribution,
      id,
      timestamp: new Date(),
    };
    this.poolContributions.set(id, contribution);
    return contribution;
  }

  async getAllPoolContributions(): Promise<PoolContribution[]> {
    return Array.from(this.poolContributions.values());
  }

  async getTotalPool(): Promise<number> {
    const contributions = Array.from(this.poolContributions.values());
    const totalIn = contributions.reduce((sum, c) => sum + c.amount, 0);
    
    // Subtract distributed amounts
    const payouts = Array.from(this.redistributionPayouts.values());
    const totalOut = payouts.reduce((sum, p) => sum + p.payout, 0);
    
    return Math.max(0, totalIn - totalOut);
  }
}

export const storage = new MemStorage();
