import bcrypt from "bcrypt";
import type { User } from "@shared/schema";
import { storage } from "./storage";

// Filter sensitive fields from user object
export function sanitizeUser(user: User): Omit<User, 'password'> {
  const { password, ...sanitized } = user;
  return sanitized;
}

// Session-based authentication
export async function authenticateUser(username: string, password: string): Promise<User | null> {
  const user = await storage.getUserByUsername(username);
  if (!user) return null;
  
  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) return null;
  
  return user;
}

// Get current user from session
export async function getCurrentUserId(req: any): Promise<string | null> {
  return req.session?.userId || null;
}
