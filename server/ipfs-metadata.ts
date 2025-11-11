import IpfsOnlyHash from "ipfs-only-hash";
import type { Contribution, User } from "@shared/schema";
import type { ContributionMetadata, RitualMetadata } from "@shared/ipfs-metadata-types";
import { contributionMetadataSchema, ritualMetadataSchema } from "@shared/ipfs-metadata-types";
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

export async function prepareIPFSArtifact(
  entityType: "contribution" | "ritual",
  entityId: string,
  storage: IStorage
): Promise<{ metadata: any; cid: string }> {
  let metadata: any;

  if (entityType === "contribution") {
    const contribution = await storage.getContribution(entityId);
    if (!contribution) throw new Error("Contribution not found");

    const user = await storage.getUser(contribution.userId);
    if (!user) throw new Error("User not found");

    metadata = await generateContributionMetadata(contribution, user);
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
  } else {
    throw new Error("Unsupported entity type");
  }

  const cid = await calculateCID(metadata);

  return { metadata, cid };
}
