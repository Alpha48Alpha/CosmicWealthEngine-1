import type { User } from "@shared/schema";
import { storage } from "./storage";

// Filter sensitive fields from user object
export function sanitizeUser(user: User): Omit<User, 'password'> {
  const { password, ...sanitized } = user;
  return sanitized;
}

// Get current user (for now, defaults to CosmicPioneer)
let cachedUserId: string | null = null;

export async function getCurrentUserId(): Promise<string> {
  if (cachedUserId) return cachedUserId;

  const user = await storage.getUserByUsername("CosmicPioneer");
  if (!user) {
    throw new Error("Default user not found - run seed script");
  }

  cachedUserId = user.id;
  return user.id;
}
