import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { setupAuth } from "./auth";
import bcrypt from "bcrypt";
import { storage } from "./storage";

const app = express();

// Add session types to Express Request
declare module 'express-session' {
  interface SessionData {
    userId: string;
  }
}

declare module 'http' {
  interface IncomingMessage {
    rawBody: unknown
  }
}

// Trust proxy (needed for Replit and most deployment platforms)
app.set('trust proxy', 1);

// Check for required environment variables
if (process.env.NODE_ENV === 'production' && !process.env.SESSION_SECRET) {
  console.warn("WARNING: SESSION_SECRET not set in production. Sessions may not persist!");
}

// CORS configuration for production
app.use((req, res, next) => {
  const origin = req.headers.origin;
  const isDevelopment = process.env.NODE_ENV === 'development';
  
  if (isDevelopment) {
    res.header('Access-Control-Allow-Origin', '*');
  } else if (origin) {
    // In production, allow the specific origin
    res.header('Access-Control-Allow-Origin', origin);
  }
  
  res.header('Access-Control-Allow-Credentials', 'true');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

app.use(express.json({
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: false }));

// Setup authentication (this includes session middleware)
setupAuth(app);

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "…";
      }

      log(logLine);
    }
  });

  next();
});

// Function to ensure default user exists
async function ensureDefaultUser() {
  try {
    const users = await storage.getAllUsers();
    if (users.length === 0) {
      console.log("Creating default user for production...");
      const passwordHash = await bcrypt.hash("cosmic123", 10);
      await storage.createUser({
        username: "CosmicPioneer",
        password: "cosmic123", // The storage layer will hash this
      });
      console.log("Default user created: CosmicPioneer (password: cosmic123)");
    }
  } catch (error) {
    console.error("Error ensuring default user:", error);
  }
}

(async () => {
  const server = await registerRoutes(app);

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
    
    // Ensure default user exists after server starts
    ensureDefaultUser();
  });
})();
