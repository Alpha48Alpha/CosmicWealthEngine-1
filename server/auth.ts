import session from "express-session";
import MemoryStore from "memorystore";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import bcrypt from "bcrypt";
import { storage } from "./storage";
import type { User } from "@shared/schema";
import type { Express } from "express";

// Create memory store with proper production settings
const createMemoryStore = MemoryStore(session);

// Filter sensitive fields from user object
export function sanitizeUser(user: User): Omit<User, 'password'> {
  const { password, ...sanitized } = user;
  return sanitized;
}

export function setupAuth(app: Express) {
  // Get environment variables
  const isDevelopment = process.env.NODE_ENV === 'development';
  const sessionSecret = process.env.SESSION_SECRET || 'dev-secret-change-in-production';
  
  // Production URL detection for Replit
  const productionUrl = process.env.REPLIT_DOMAINS ? 
    `https://${process.env.REPLIT_DOMAINS.split(',')[0]}` : 
    undefined;
  
  // Configure session middleware with production-ready settings
  app.use(
    session({
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      store: new createMemoryStore({
        checkPeriod: 86400000, // Prune expired entries every 24h
        ttl: 86400000, // Sessions last 24 hours
        max: 1000, // Max 1000 sessions
      }),
      cookie: {
        secure: !isDevelopment, // Secure cookies in production (HTTPS only)
        httpOnly: true, // Prevent XSS attacks
        sameSite: isDevelopment ? 'lax' : 'none', // 'none' for cross-origin in production
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
        domain: isDevelopment ? undefined : (productionUrl ? new URL(productionUrl).hostname : undefined),
      },
      name: 'metatron.sid', // Custom session name
      proxy: !isDevelopment, // Trust proxy in production (Replit uses proxies)
    })
  );
  
  // Initialize Passport
  app.use(passport.initialize());
  app.use(passport.session());
  
  // Configure Passport LocalStrategy
  passport.use(new LocalStrategy(
    async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user) {
          return done(null, false, { message: "Incorrect username." });
        }
        
        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
          return done(null, false, { message: "Incorrect password." });
        }
        
        return done(null, user);
      } catch (error) {
        return done(error);
      }
    }
  ));
  
  // Serialize user to store in session
  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });
  
  // Deserialize user from session
  passport.deserializeUser(async (id: string, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });
}

// Helper to get current user from request
export function getCurrentUser(req: any): User | null {
  return req.user || null;
}

// Helper to get current user ID from request
export async function getCurrentUserId(req: any): Promise<string | null> {
  return req.user?.id || null;
}

// Session-based authentication (kept for backward compatibility)
export async function authenticateUser(username: string, password: string): Promise<User | null> {
  const user = await storage.getUserByUsername(username);
  if (!user) return null;
  
  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) return null;
  
  return user;
}
