import { z } from "zod";

export const contributionMetadataSchema = z.object({
  version: z.literal("1.0"),
  entityType: z.literal("contribution"),
  entityId: z.string(),
  timestamp: z.string(),
  user: z.object({
    id: z.string(),
    username: z.string(),
    soulScore: z.number(),
  }),
  contribution: z.object({
    type: z.enum(["meditation", "volunteering", "creativity", "learning", "kindness"]),
    description: z.string(),
    symbolicValue: z.number(),
    impact: z.string(),
  }),
  provenance: z.object({
    blockchainExportReady: z.boolean(),
  }),
});

// Enhanced Premium Contribution Metadata
export const premiumContributionMetadataSchema = z.object({
  version: z.literal("2.0"),
  tier: z.literal("premium"),
  entityType: z.literal("contribution"),
  entityId: z.string(),
  artifactId: z.string(), // Unique artifact identifier
  timestamp: z.string(),
  user: z.object({
    id: z.string(),
    username: z.string(),
    soulScore: z.number(),
    rank: z.number().optional(),
    totalContributions: z.number().optional(),
  }),
  contribution: z.object({
    type: z.enum(["meditation", "volunteering", "creativity", "learning", "kindness"]),
    description: z.string(),
    symbolicValue: z.number(),
    adjustedValue: z.number(), // With bonus multiplier
    impact: z.string(),
    bonusMultiplier: z.number(),
    tokenReward: z.number(),
  }),
  cosmicSignature: z.object({
    lunarPhase: z.string(),
    cosmicAlignment: z.number(), // 0-100
    energyLevel: z.number(), // 0-100
    vibrationFrequency: z.number(), // Hz
  }),
  blockchain: z.object({
    readyForExport: z.boolean(),
    estimatedGasCost: z.string(),
    targetNetworks: z.array(z.string()),
  }),
  provenance: z.object({
    blockchainExportReady: z.boolean(),
    ipfsPinReady: z.boolean(),
    verificationHash: z.string(), // SHA-256 of the content
  }),
});

export const ritualMetadataSchema = z.object({
  version: z.literal("1.0"),
  entityType: z.literal("ritual"),
  entityId: z.string(),
  timestamp: z.string(),
  ritual: z.object({
    name: z.string(),
    type: z.string(),
    participants: z.number(),
    energyLevel: z.number(),
    description: z.string(),
  }),
  provenance: z.object({
    blockchainExportReady: z.boolean(),
  }),
});

export type ContributionMetadata = z.infer<typeof contributionMetadataSchema>;
export type PremiumContributionMetadata = z.infer<typeof premiumContributionMetadataSchema>;
export type RitualMetadata = z.infer<typeof ritualMetadataSchema>;
export type IPFSMetadata = ContributionMetadata | PremiumContributionMetadata | RitualMetadata;
