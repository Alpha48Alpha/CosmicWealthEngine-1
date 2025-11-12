const hre = require("hardhat");
const addresses = require("../deployed-addresses.json");

async function main() {
  console.log("Verifying contracts on", hre.network.name);
  
  // Verify MetaTronToken
  try {
    await hre.run("verify:verify", {
      address: addresses.token,
      constructorArguments: [],
    });
    console.log("MetaTronToken verified");
  } catch (error) {
    console.log("MetaTronToken verification error:", error.message);
  }
  
  // Verify WealthRedistribution
  try {
    await hre.run("verify:verify", {
      address: addresses.redistribution,
      constructorArguments: [addresses.token],
    });
    console.log("WealthRedistribution verified");
  } catch (error) {
    console.log("WealthRedistribution verification error:", error.message);
  }
  
  // Verify SoulOracle
  try {
    await hre.run("verify:verify", {
      address: addresses.oracle,
      constructorArguments: [],
    });
    console.log("SoulOracle verified");
  } catch (error) {
    console.log("SoulOracle verification error:", error.message);
  }
  
  // Verify MetaTronDAO
  try {
    await hre.run("verify:verify", {
      address: addresses.dao,
      constructorArguments: [addresses.token],
    });
    console.log("MetaTronDAO verified");
  } catch (error) {
    console.log("MetaTronDAO verification error:", error.message);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });