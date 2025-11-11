import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  soulScore: real("soul_score").notNull().default(29),
  balance: real("balance").notNull().default(0),
  spiritualContribution: real("spiritual_contribution").notNull().default(0),
  happinessScore: real("happiness_score").default(50),
});

export const contributions = pgTable("contributions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  type: text("type").notNull(),
  description: text("description").notNull(),
  symbolicValue: real("symbolic_value").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const redistributions = pgTable("redistributions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  cycleNumber: integer("cycle_number").notNull(),
  totalPool: real("total_pool").notNull(),
  totalSoulScore: real("total_soul_score").notNull(),
  executedAt: timestamp("executed_at").notNull().defaultNow(),
  nextRedistribution: timestamp("next_redistribution").notNull(),
});

export const redistributionPayouts = pgTable("redistribution_payouts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  redistributionId: varchar("redistribution_id").notNull(),
  userId: varchar("user_id").notNull(),
  soulScore: real("soul_score").notNull(),
  payout: real("payout").notNull(),
});

export const daoProposals = pgTable("dao_proposals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  proposalType: text("proposal_type").notNull(),
  targetValue: real("target_value"),
  triggerCondition: text("trigger_condition"),
  status: text("status").notNull().default("active"),
  createdBy: varchar("created_by").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  votingEndsAt: timestamp("voting_ends_at").notNull(),
  executed: boolean("executed").notNull().default(false),
});

export const daoVotes = pgTable("dao_votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  proposalId: varchar("proposal_id").notNull(),
  userId: varchar("user_id").notNull(),
  voteWeight: real("vote_weight").notNull(),
  support: boolean("support").notNull(),
  votedAt: timestamp("voted_at").notNull().defaultNow(),
});

export const poolContributions = pgTable("pool_contributions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  amount: real("amount").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertContributionSchema = createInsertSchema(contributions).omit({
  id: true,
  timestamp: true,
});

export const insertDAOProposalSchema = createInsertSchema(daoProposals).omit({
  id: true,
  createdAt: true,
  status: true,
  executed: true,
});

export const insertDAOVoteSchema = createInsertSchema(daoVotes).omit({
  id: true,
  votedAt: true,
});

export const insertPoolContributionSchema = createInsertSchema(poolContributions).omit({
  id: true,
  timestamp: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type Contribution = typeof contributions.$inferSelect;
export type InsertContribution = z.infer<typeof insertContributionSchema>;
export type Redistribution = typeof redistributions.$inferSelect;
export type RedistributionPayout = typeof redistributionPayouts.$inferSelect;
export type DAOProposal = typeof daoProposals.$inferSelect;
export type InsertDAOProposal = z.infer<typeof insertDAOProposalSchema>;
export type DAOVote = typeof daoVotes.$inferSelect;
export type InsertDAOVote = z.infer<typeof insertDAOVoteSchema>;
export type PoolContribution = typeof poolContributions.$inferSelect;
export type InsertPoolContribution = z.infer<typeof insertPoolContributionSchema>;
