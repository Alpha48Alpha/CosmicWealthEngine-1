import { storage } from "./storage";

async function seed() {
  console.log("Seeding database...");

  // Create default user if doesn't exist
  const existingUser = await storage.getUserByUsername("CosmicPioneer");
  
  if (!existingUser) {
    const defaultUser = await storage.createUser({
      username: "CosmicPioneer",
      password: "cosmic123", // Will be hashed by storage layer
    });

    // Update with initial cosmic values
    await storage.updateUserSoulScore(defaultUser.id, 42, 0.325);
    await storage.updateUserBalance(defaultUser.id, 125.50);
    await storage.updateUserHappiness(defaultUser.id, 75);

    console.log("✓ Created default user: CosmicPioneer");
    console.log(`  ID: ${defaultUser.id}`);
    console.log("  Soul Score: 42");
    console.log("  Balance: 125.50 MTN");
  } else {
    console.log("✓ Default user already exists");
  }

  console.log("Seeding complete!");
  process.exit(0);
}

seed().catch((error) => {
  console.error("Seeding failed:", error);
  process.exit(1);
});
