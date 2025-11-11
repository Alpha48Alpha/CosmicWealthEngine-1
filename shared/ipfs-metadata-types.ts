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
export type RitualMetadata = z.infer<typeof ritualMetadataSchema>;
export type IPFSMetadata = ContributionMetadata | RitualMetadata;
