const hre = require("hardhat");

async function main() {
  console.log("Deploying MetaTron contracts...");
  
  // Deploy MetaTronToken
  const MetaTronToken = await hre.ethers.getContractFactory("MetaTronToken");
  const token = await MetaTronToken.deploy();
  await token.waitForDeployment();
  const tokenAddress = await token.getAddress();
  console.log("MetaTronToken deployed to:", tokenAddress);
  
  // Deploy WealthRedistribution
  const WealthRedistribution = await hre.ethers.getContractFactory("WealthRedistribution");
  const redistribution = await WealthRedistribution.deploy(tokenAddress);
  await redistribution.waitForDeployment();
  const redistributionAddress = await redistribution.getAddress();
  console.log("WealthRedistribution deployed to:", redistributionAddress);
  
  // Deploy SoulOracle
  const SoulOracle = await hre.ethers.getContractFactory("SoulOracle");
  const oracle = await SoulOracle.deploy();
  await oracle.waitForDeployment();
  const oracleAddress = await oracle.getAddress();
  console.log("SoulOracle deployed to:", oracleAddress);
  
  // Deploy MetaTronDAO
  const MetaTronDAO = await hre.ethers.getContractFactory("MetaTronDAO");
  const dao = await MetaTronDAO.deploy(tokenAddress);
  await dao.waitForDeployment();
  const daoAddress = await dao.getAddress();
  console.log("MetaTronDAO deployed to:", daoAddress);
  
  // Deploy MetaTronSoulKey
  const MetaTronSoulKey = await hre.ethers.getContractFactory("MetaTronSoulKey");
  const soulKey = await MetaTronSoulKey.deploy();
  await soulKey.waitForDeployment();
  const soulKeyAddress = await soulKey.getAddress();
  console.log("MetaTronSoulKey deployed to:", soulKeyAddress);
  
  // Save addresses to file
  const fs = require("fs");
  const addresses = {
    token: tokenAddress,
    redistribution: redistributionAddress,
    oracle: oracleAddress,
    dao: daoAddress,
    soulKey: soulKeyAddress,
    network: hre.network.name,
    timestamp: new Date().toISOString()
  };
  
  fs.writeFileSync(
    "./deployed-addresses.json",
    JSON.stringify(addresses, null, 2)
  );
  
  console.log("\nDeployment complete! Addresses saved to deployed-addresses.json");
  console.log("\nTo verify contracts, run:");
  console.log(`npx hardhat verify --network ${hre.network.name} ${tokenAddress}`);
  console.log(`npx hardhat verify --network ${hre.network.name} ${redistributionAddress} "${tokenAddress}"`);
  console.log(`npx hardhat verify --network ${hre.network.name} ${oracleAddress}`);
  console.log(`npx hardhat verify --network ${hre.network.name} ${daoAddress} "${tokenAddress}"`);
  console.log(`npx hardhat verify --network ${hre.network.name} ${soulKeyAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });