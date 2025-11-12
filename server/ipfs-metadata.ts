import IpfsOnlyHash from "ipfs-only-hash";
import crypto from 'crypto';
import type { Contribution, User } from "@shared/schema";
import type { ContributionMetadata, PremiumContributionMetadata, RitualMetadata } from "@shared/ipfs-metadata-types";
import { contributionMetadataSchema, premiumContributionMetadataSchema, ritualMetadataSchema } from "@shared/ipfs-metadata-types";
import type { IStorage } from "./storage";

export async function generateContributionMetadata(
  contribution: Contribution,
  user: User
): Promise<ContributionMetadata> {
  const metadata: ContributionMetadata = {
    version: "1.0",
    entityType: "contribution",
    entityId: contribution.id,
    timestamp: contribution.timestamp.toISOString(),
    user: {
      id: user.id,
      username: user.username,
      soulScore: user.soulScore,
    },
    contribution: {
      type: contribution.type as any,
      description: contribution.description || `${contribution.type} contribution`,
      symbolicValue: contribution.symbolicValue,
      impact: `Soul score impact: ${(contribution.symbolicValue * 40).toFixed(2)} points`,
    },
    provenance: {
      blockchainExportReady: true,
    },
  };

  contributionMetadataSchema.parse(metadata);

  return metadata;
}

export async function generateRitualMetadata(
  ritual: {
    id: string;
    timestamp: string;
    name?: string;
    type?: string;
    participants?: number;
    energyLevel?: number;
    description?: string;
  }
): Promise<RitualMetadata> {
  const metadata: RitualMetadata = {
    version: "1.0",
    entityType: "ritual",
    entityId: ritual.id,
    timestamp: ritual.timestamp,
    ritual: {
      name: ritual.name || "Cosmic Alignment Ceremony",
      type: ritual.type || "lunar_phase",
      participants: ritual.participants || 0,
      energyLevel: ritual.energyLevel || 75,
      description: ritual.description || "A sacred cosmic ritual for soul alignment",
    },
    provenance: {
      blockchainExportReady: true,
    },
  };

  ritualMetadataSchema.parse(metadata);

  return metadata;
}

export async function calculateCID(metadata: any): Promise<string> {
  const sortedMetadata: any = {};
  Object.keys(metadata).sort().forEach(key => {
    const value = metadata[key];
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      sortedMetadata[key] = {};
      Object.keys(value).sort().forEach(subKey => {
        sortedMetadata[key][subKey] = value[subKey];
      });
    } else {
      sortedMetadata[key] = value;
    }
  });

  const json = JSON.stringify(sortedMetadata);
  const cid = await IpfsOnlyHash.of(Buffer.from(json));

  return cid;
}

// Helper function for lunar phase calculation
function getLunarPhase(date: Date): string {
  const phases = ["New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", 
                  "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"];
  const daysSinceNew = ((date.getTime() / 86400000) % 29.53);
  const phaseIndex = Math.floor((daysSinceNew / 29.53) * 8);
  return phases[phaseIndex] || "New Moon";
}

// Generate premium metadata with all enhancements
export async function generatePremiumContributionMetadata(
  contribution: Contribution,
  user: User,
  stats?: { rank?: number; totalContributions?: number }
): Promise<PremiumContributionMetadata> {
  // Generate unique artifact ID
  const artifactId = `MTN-${contribution.type.toUpperCase()}-${Date.now()}-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  
  // Calculate cosmic signature (simulated)
  const cosmicSignature = {
    lunarPhase: getLunarPhase(new Date(contribution.timestamp)),
    cosmicAlignment: Math.round(user.soulScore * 1.45), // 0-100 scale
    energyLevel: Math.round((contribution.symbolicValue * 100 + user.soulScore) / 2),
    vibrationFrequency: 432 + (user.soulScore * 10), // 432Hz base + soul frequency
  };
  
  // Calculate bonus multiplier
  const bonuses: Record<string, number> = {
    meditation: 1.5,
    volunteering: 2.0,
    creativity: 1.75,
    learning: 1.25,
    kindness: 1.5,
  };
  const bonusMultiplier = bonuses[contribution.type] || 1.0;
  const adjustedValue = Math.min(contribution.symbolicValue * bonusMultiplier, 1.0);
  const tokenReward = adjustedValue * 100 * bonusMultiplier;
  
  const metadata: PremiumContributionMetadata = {
    version: "2.0",
    tier: "premium",
    entityType: "contribution",
    entityId: contribution.id,
    artifactId,
    timestamp: contribution.timestamp.toISOString(),
    user: {
      id: user.id,
      username: user.username,
      soulScore: user.soulScore,
      rank: stats?.rank,
      totalContributions: stats?.totalContributions,
    },
    contribution: {
      type: contribution.type as any,
      description: contribution.description || `Premium ${contribution.type} contribution`,
      symbolicValue: contribution.symbolicValue,
      adjustedValue,
      impact: `Soul score impact: ${(adjustedValue * 40).toFixed(2)} points | Token reward: ${tokenReward.toFixed(2)} MTN`,
      bonusMultiplier,
      tokenReward,
    },
    cosmicSignature,
    blockchain: {
      readyForExport: true,
      estimatedGasCost: "0.005 ETH",
      targetNetworks: ["ethereum", "polygon", "base", "arbitrum", "optimism"],
    },
    provenance: {
      blockchainExportReady: true,
      ipfsPinReady: true,
      verificationHash: "", // Will be calculated after JSON serialization
    },
  };
  
  // Calculate verification hash
  const jsonContent = JSON.stringify(metadata, Object.keys(metadata).sort());
  metadata.provenance.verificationHash = crypto.createHash('sha256').update(jsonContent).digest('hex');
  
  // Validate schema
  premiumContributionMetadataSchema.parse(metadata);
  
  return metadata;
}

export async function prepareIPFSArtifact(
  entityType: "contribution" | "ritual",
  entityId: string,
  storage: IStorage
): Promise<{ metadata: any; cid: string; artifactId?: string; tier?: string }> {
  let metadata: any;
  let artifactId: string | undefined;
  let tier: string | undefined;

  if (entityType === "contribution") {
    const contribution = await storage.getContribution(entityId);
    if (!contribution) throw new Error("Contribution not found");

    const user = await storage.getUser(contribution.userId);
    if (!user) throw new Error("User not found");

    // Get user stats for premium metadata
    const allUsers = await storage.getAllUsers();
    const contributions = await storage.getUserContributions(user.id);
    const sortedUsers = allUsers.sort((a, b) => b.soulScore - a.soulScore);
    const rank = sortedUsers.findIndex(u => u.id === user.id) + 1;
    
    // Generate premium metadata for high-value contributions
    if (contribution.symbolicValue >= 0.5) {
      metadata = await generatePremiumContributionMetadata(contribution, user, {
        rank,
        totalContributions: contributions.length,
      });
      artifactId = (metadata as PremiumContributionMetadata).artifactId;
      tier = "premium";
    } else {
      metadata = await generateContributionMetadata(contribution, user);
      tier = "standard";
    }
  } else if (entityType === "ritual") {
    metadata = await generateRitualMetadata({
      id: entityId,
      timestamp: "2025-01-01T00:00:00.000Z",
      name: "Sample Cosmic Ritual",
      type: "lunar_phase",
      participants: 10,
      energyLevel: 80,
      description: "A sacred ritual for cosmic alignment",
    });
    tier = "standard";
  } else {
    throw new Error("Unsupported entity type");
  }

  const cid = await calculateCID(metadata);

  return { metadata, cid, artifactId, tier };
}
