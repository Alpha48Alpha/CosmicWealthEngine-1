const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("MetaTron Contracts", function () {
  let token, redistribution, oracle, dao;
  let owner, addr1, addr2;
  
  beforeEach(async function () {
    [owner, addr1, addr2] = await ethers.getSigners();
    
    // Deploy contracts
    const MetaTronToken = await ethers.getContractFactory("MetaTronToken");
    token = await MetaTronToken.deploy();
    
    const WealthRedistribution = await ethers.getContractFactory("WealthRedistribution");
    redistribution = await WealthRedistribution.deploy(await token.getAddress());
    
    const SoulOracle = await ethers.getContractFactory("SoulOracle");
    oracle = await SoulOracle.deploy();
    
    const MetaTronDAO = await ethers.getContractFactory("MetaTronDAO");
    dao = await MetaTronDAO.deploy(await token.getAddress());
  });
  
  describe("MetaTronToken", function () {
    it("Should calculate soul score correctly", async function () {
      // M(x) = 40x + 29
      expect(await token.calculateSoulScore(1)).to.equal(69); // 40*1 + 29
      expect(await token.calculateSoulScore(0)).to.equal(29); // 40*0 + 29
    });
    
    it("Should update soul scores", async function () {
      await token.updateSoulScore(addr1.address, 1);
      expect(await token.soulScores(addr1.address)).to.equal(69);
    });
  });
  
  describe("WealthRedistribution", function () {
    it("Should accept deposits", async function () {
      await redistribution.depositToPool({ value: ethers.parseEther("1") });
      const pool = await redistribution.currentPool();
      expect(pool.totalAmount).to.equal(ethers.parseEther("1"));
    });
  });
  
  describe("SoulOracle", function () {
    it("Should record contributions", async function () {
      await oracle.recordContribution(
        "meditation",
        "Morning meditation",
        50,
        "QmTestHash"
      );
      
      const contributions = await oracle.getUserContributions(owner.address);
      expect(contributions.length).to.equal(1);
      expect(contributions[0].symbolicValue).to.equal(50);
    });
  });
});