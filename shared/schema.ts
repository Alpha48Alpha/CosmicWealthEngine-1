import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, timestamp, boolean, index, jsonb } from "drizzle-orm/pg-core";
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
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  subscriptionStatus: text("subscription_status"),
}, (table) => ({
  soulScoreIdx: index("users_soul_score_idx").on(table.soulScore),
  usernameIdx: index("users_username_idx").on(table.username),
}));

export const contributions = pgTable("contributions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: text("type").notNull(),
  description: text("description").notNull(),
  symbolicValue: real("symbolic_value").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
}, (table) => ({
  userIdIdx: index("contributions_user_id_idx").on(table.userId),
  timestampIdx: index("contributions_timestamp_idx").on(table.timestamp),
}));

export const redistributions = pgTable("redistributions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  cycleNumber: integer("cycle_number").notNull(),
  totalPool: real("total_pool").notNull(),
  totalSoulScore: real("total_soul_score").notNull(),
  executedAt: timestamp("executed_at").notNull().defaultNow(),
  nextRedistribution: timestamp("next_redistribution").notNull(),
}, (table) => ({
  executedAtIdx: index("redistributions_executed_at_idx").on(table.executedAt),
}));

export const redistributionPayouts = pgTable("redistribution_payouts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  redistributionId: varchar("redistribution_id").notNull().references(() => redistributions.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  soulScore: real("soul_score").notNull(),
  payout: real("payout").notNull(),
}, (table) => ({
  redistributionIdIdx: index("payouts_redistribution_id_idx").on(table.redistributionId),
  userIdIdx: index("payouts_user_id_idx").on(table.userId),
}));

export const daoProposals = pgTable("dao_proposals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description").notNull(),
  proposalType: text("proposal_type").notNull(),
  targetValue: real("target_value"),
  triggerCondition: text("trigger_condition"),
  status: text("status").notNull().default("active"),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  votingEndsAt: timestamp("voting_ends_at").notNull(),
  executed: boolean("executed").notNull().default(false),
}, (table) => ({
  statusIdx: index("proposals_status_idx").on(table.status),
  createdByIdx: index("proposals_created_by_idx").on(table.createdBy),
  createdAtIdx: index("proposals_created_at_idx").on(table.createdAt),
}));

export const daoVotes = pgTable("dao_votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  proposalId: varchar("proposal_id").notNull().references(() => daoProposals.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  voteWeight: real("vote_weight").notNull(),
  support: boolean("support").notNull(),
  votedAt: timestamp("voted_at").notNull().defaultNow(),
}, (table) => ({
  proposalIdIdx: index("votes_proposal_id_idx").on(table.proposalId),
  userIdIdx: index("votes_user_id_idx").on(table.userId),
  proposalUserIdx: index("votes_proposal_user_idx").on(table.proposalId, table.userId),
}));

export const poolContributions = pgTable("pool_contributions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  amount: real("amount").notNull(),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
}, (table) => ({
  userIdIdx: index("pool_contributions_user_id_idx").on(table.userId),
}));

// Event log for all system actions (immutable)
export const events = pgTable("events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  eventType: text("event_type").notNull(), // contribution, vote, redistribution, prediction, etc.
  userId: varchar("user_id").references(() => users.id),
  entityId: varchar("entity_id"), // ID of related entity (contribution, proposal, etc.)
  data: text("data").notNull(), // JSON payload
  timestamp: timestamp("timestamp").notNull().defaultNow(),
}, (table) => ({
  userIdIdx: index("events_user_id_idx").on(table.userId),
  eventTypeIdx: index("events_event_type_idx").on(table.eventType),
  timestampIdx: index("events_timestamp_idx").on(table.timestamp),
}));

// AI happiness predictions with feedback loop
export const happinessPredictions = pgTable("happiness_predictions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  inputSoulScore: real("input_soul_score").notNull(),
  inputContributions: integer("input_contributions").notNull(),
  inputBalance: real("input_balance").notNull(),
  predictedHappiness: real("predicted_happiness").notNull(),
  actualFeedback: real("actual_feedback"), // User's actual happiness rating (1-100)
  modelVersion: text("model_version").notNull().default("v1.0"),
  predictionError: real("prediction_error"), // Calculated after feedback
  createdAt: timestamp("created_at").notNull().defaultNow(),
  feedbackAt: timestamp("feedback_at"),
}, (table) => ({
  userIdIdx: index("predictions_user_id_idx").on(table.userId),
  createdAtIdx: index("predictions_created_at_idx").on(table.createdAt),
}));

// Zero-knowledge proof commitments (simulation)
export const zkCommitments = pgTable("zk_commitments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  entityType: text("entity_type").notNull(), // soul_score, contribution, vote
  entityId: varchar("entity_id"),
  commitmentHash: text("commitment_hash").notNull(), // SHA-256 hash
  challengeHash: text("challenge_hash"),
  responseHash: text("response_hash"),
  verified: boolean("verified").notNull().default(false),
  verifiedAt: timestamp("verified_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  userIdIdx: index("zk_user_id_idx").on(table.userId),
  entityTypeIdx: index("zk_entity_type_idx").on(table.entityType),
  createdAtIdx: index("zk_created_at_idx").on(table.createdAt),
}));

// Blockchain export artifacts
export const blockchainExports = pgTable("blockchain_exports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  exportedBy: varchar("exported_by").notNull().references(() => users.id),
  network: varchar("network").notNull(), // ethereum, polygon, base, etc.
  solidityContract: text("solidity_contract").notNull(), // Generated Solidity code
  deploymentScript: text("deployment_script").notNull(), // Hardhat deployment script
  manifestJson: jsonb("manifest_json").notNull(), // Initialization data
  version: varchar("version").notNull(), // Semantic version
  totalUsers: integer("total_users").notNull(),
  totalSoulScore: real("total_soul_score").notNull(),
  totalBalance: real("total_balance").notNull(),
  exportHash: varchar("export_hash").notNull(), // SHA-256 hash for integrity
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  networkIdx: index("exports_network_idx").on(table.network),
  createdAtIdx: index("exports_created_at_idx").on(table.createdAt),
  exportedByIdx: index("exports_exported_by_idx").on(table.exportedBy),
}));

// IPFS metadata artifacts
export const ipfsArtifacts = pgTable("ipfs_artifacts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  entityType: text("entity_type").notNull(), // contribution, redistribution, ritual
  entityId: varchar("entity_id").notNull(),
  metadata: text("metadata").notNull(), // JSON metadata
  cid: text("cid"), // IPFS CID (null until pinned)
  pinned: boolean("pinned").notNull().default(false),
  pinnedAt: timestamp("pinned_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  entityTypeIdx: index("ipfs_artifacts_entity_type_idx").on(table.entityType),
  entityIdIdx: index("ipfs_artifacts_entity_id_idx").on(table.entityId),
  cidIdx: index("ipfs_artifacts_cid_idx").on(table.cid),
  createdAtIdx: index("ipfs_artifacts_created_at_idx").on(table.createdAt),
}));

// Zero-knowledge proofs for private soul score verification
export const zkProofs = pgTable("zk_proofs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  proofType: text("proof_type").notNull(), // 'threshold', 'range', 'equality'
  commitment: text("commitment").notNull(), // SHA-256 hash of score + nonce
  criteria: jsonb("criteria").notNull(), // { minScore?: number, maxScore?: number, targetScore?: number }
  verified: boolean("verified").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
}, (table) => ({
  userIdIdx: index("zk_proofs_user_id_idx").on(table.userId),
  proofTypeIdx: index("zk_proofs_proof_type_idx").on(table.proofType),
  createdAtIdx: index("zk_proofs_created_at_idx").on(table.createdAt),
}));

// Withdrawal history for blockchain withdrawals
export const withdrawalHistory = pgTable("withdrawal_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  amount: real("amount").notNull(),
  recipientAddress: text("recipient_address").notNull(),
  network: text("network").notNull(),
  txHash: text("tx_hash"),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  confirmedAt: timestamp("confirmed_at"),
}, (table) => ({
  userIdIdx: index("withdrawal_history_user_id_idx").on(table.userId),
  statusIdx: index("withdrawal_history_status_idx").on(table.status),
  createdAtIdx: index("withdrawal_history_created_at_idx").on(table.createdAt),
}));

// Deposit tracking for incoming funds
export const deposits = pgTable("deposits", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  amount: real("amount").notNull(),
  fromAddress: text("from_address"), // Optional: sender's address
  toAddress: text("to_address").notNull().default("0xc26a7d2f64fcd3b7972cb926fe556ed3d71c8d4f"),
  txHash: text("tx_hash"), // Blockchain transaction hash (if applicable)
  network: text("network").default("ethereum"), // Network used for deposit
  status: text("status").notNull().default("pending"), // pending, confirmed, failed
  creditedToBalance: boolean("credited_to_balance").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  confirmedAt: timestamp("confirmed_at"),
}, (table) => ({
  userIdIdx: index("deposits_user_id_idx").on(table.userId),
  statusIdx: index("deposits_status_idx").on(table.status),
  createdAtIdx: index("deposits_created_at_idx").on(table.createdAt),
}));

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

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  timestamp: true,
});

export const insertHappinessPredictionSchema = createInsertSchema(happinessPredictions).omit({
  id: true,
  createdAt: true,
  feedbackAt: true,
  predictionError: true,
});

export const insertZKCommitmentSchema = createInsertSchema(zkCommitments).omit({
  id: true,
  createdAt: true,
  verified: true,
  verifiedAt: true,
});

export const insertBlockchainExportSchema = createInsertSchema(blockchainExports).omit({
  id: true,
  createdAt: true,
});

export const insertIPFSArtifactSchema = createInsertSchema(ipfsArtifacts).omit({
  id: true,
  createdAt: true,
  pinned: true,
  pinnedAt: true,
});

export const insertZKProofSchema = createInsertSchema(zkProofs).omit({
  id: true,
  createdAt: true,
  verified: true,
});

export const insertWithdrawalHistorySchema = createInsertSchema(withdrawalHistory).omit({
  id: true,
  createdAt: true,
  confirmedAt: true,
});

export const insertDepositSchema = createInsertSchema(deposits).omit({
  id: true,
  createdAt: true,
  confirmedAt: true,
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
export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;
export type HappinessPrediction = typeof happinessPredictions.$inferSelect;
export type InsertHappinessPrediction = z.infer<typeof insertHappinessPredictionSchema>;
export type ZKCommitment = typeof zkCommitments.$inferSelect;
export type InsertZKCommitment = z.infer<typeof insertZKCommitmentSchema>;
export type BlockchainExport = typeof blockchainExports.$inferSelect;
export type InsertBlockchainExport = z.infer<typeof insertBlockchainExportSchema>;
export type IPFSArtifact = typeof ipfsArtifacts.$inferSelect;
export type InsertIPFSArtifact = z.infer<typeof insertIPFSArtifactSchema>;
export type ZKProof = typeof zkProofs.$inferSelect;
export type InsertZKProof = z.infer<typeof insertZKProofSchema>;
export type WithdrawalHistory = typeof withdrawalHistory.$inferSelect;
export type InsertWithdrawalHistory = z.infer<typeof insertWithdrawalHistorySchema>;
export type Deposit = typeof deposits.$inferSelect;
export type InsertDeposit = z.infer<typeof insertDepositSchema>;
