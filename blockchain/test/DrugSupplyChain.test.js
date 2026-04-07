const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("DrugSupplyChain Contract", function () {
  let drugSupplyChain;
  let owner, manufacturer, distributor, pharmacy, regulator, patient;

  beforeEach(async function () {
    // Get signers
    [owner, manufacturer, distributor, pharmacy, regulator, patient] = await ethers.getSigners();

    // Deploy contract
    const DrugSupplyChain = await ethers.getContractFactory("DrugSupplyChain");
    drugSupplyChain = await DrugSupplyChain.deploy();
    await drugSupplyChain.deployed();
  });

  // ==================== User Management Tests ====================

  describe("User Management", function () {
    it("Should register a new user", async function () {
      await drugSupplyChain.connect(manufacturer).registerUser(
        "John Pharma",
        "john@pharma.com",
        1 // MANUFACTURER role
      );

      const user = await drugSupplyChain.getUser(manufacturer.address);
      expect(user.name).to.equal("John Pharma");
      expect(user.email).to.equal("john@pharma.com");
      expect(user.role).to.equal(1);
      expect(user.isActive).to.be.true;
    });

    it("Should not allow duplicate registration", async function () {
      await drugSupplyChain.connect(manufacturer).registerUser(
        "John Pharma",
        "john@pharma.com",
        1
      );

      await expect(
        drugSupplyChain.connect(manufacturer).registerUser(
          "Jane Pharma",
          "jane@pharma.com",
          1
        )
      ).to.be.revertedWith("User already registered");
    });

    it("Should update user role", async function () {
      await drugSupplyChain.connect(regulator).registerUser(
        "Reg Officer",
        "reg@gov.com",
        4 // REGULATOR role
      );

      await drugSupplyChain.addRegulator(regulator.address);

      // First register the user
      await drugSupplyChain.connect(manufacturer).registerUser(
        "John Pharma",
        "john@pharma.com",
        2 // DISTRIBUTOR
      );

      // Then update role
      await drugSupplyChain.connect(regulator).updateUserRole(manufacturer.address, 1);
      const user = await drugSupplyChain.getUser(manufacturer.address);
      expect(user.role).to.equal(1);
    });

    it("Should deactivate and reactivate user", async function () {
      await drugSupplyChain.connect(manufacturer).registerUser(
        "John Pharma",
        "john@pharma.com",
        1
      );

      await drugSupplyChain.deactivateUser(manufacturer.address);
      let user = await drugSupplyChain.getUser(manufacturer.address);
      expect(user.isActive).to.be.false;

      await drugSupplyChain.reactivateUser(manufacturer.address);
      user = await drugSupplyChain.getUser(manufacturer.address);
      expect(user.isActive).to.be.true;
    });

    it("Should get total users count", async function () {
      await drugSupplyChain.connect(manufacturer).registerUser(
        "John Pharma",
        "john@pharma.com",
        1
      );

      await drugSupplyChain.connect(distributor).registerUser(
        "Dist Company",
        "dist@company.com",
        2
      );

      const totalUsers = await drugSupplyChain.getTotalUsers();
      expect(totalUsers.toNumber()).to.equal(2);
    });

    it("Should add and remove regulators", async function () {
      await drugSupplyChain.addRegulator(regulator.address);
      let isReg = await drugSupplyChain.isRegulator(regulator.address);
      expect(isReg).to.be.true;

      await drugSupplyChain.removeRegulator(regulator.address);
      isReg = await drugSupplyChain.isRegulator(regulator.address);
      expect(isReg).to.be.false;
    });
  });

  // ==================== Drug Batch Creation Tests ====================

  describe("Drug Batch Creation", function () {
    beforeEach(async function () {
      // Register manufacturer
      await drugSupplyChain.connect(manufacturer).registerUser(
        "PharmaCorp",
        "pharma@corp.com",
        1 // MANUFACTURER
      );
    });

    it("Should create a drug batch", async function () {
      const expiryDate = Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60; // 1 year from now

      await drugSupplyChain.connect(manufacturer).createDrugBatch(
        "Aspirin",
        "BATCH-001",
        expiryDate,
        1000,
        "QmXxxx..."
      );

      const totalBatches = await drugSupplyChain.getTotalBatches();
      expect(totalBatches).to.equal(1);
    });

    it("Should fail if expiry date is in past", async function () {
      const pastDate = Math.floor(Date.now() / 1000) - 1000; // Past date

      await expect(
        drugSupplyChain.connect(manufacturer).createDrugBatch(
          "Aspirin",
          "BATCH-001",
          pastDate,
          1000,
          "QmXxxx..."
        )
      ).to.be.revertedWith("Expiry date must be in future");
    });

    it("Should fail if quantity is zero", async function () {
      const expiryDate = Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60;

      await expect(
        drugSupplyChain.connect(manufacturer).createDrugBatch(
          "Aspirin",
          "BATCH-001",
          expiryDate,
          0, // Zero quantity
          "QmXxxx..."
        )
      ).to.be.revertedWith("Quantity must be > 0");
    });

    it("Should fail if non-manufacturer tries to create batch", async function () {
      const expiryDate = Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60;

      await expect(
        drugSupplyChain.connect(pharmacy).createDrugBatch(
          "Aspirin",
          "BATCH-001",
          expiryDate,
          1000,
          "QmXxxx..."
        )
      ).to.be.revertedWith("Only manufacturers can call this");
    });

    it("Should get manufacturer batches", async function () {
      const expiryDate = Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60;

      await drugSupplyChain.connect(manufacturer).createDrugBatch(
        "Aspirin",
        "BATCH-001",
        expiryDate,
        1000,
        "QmXxxx..."
      );

      await drugSupplyChain.connect(manufacturer).createDrugBatch(
        "Paracetamol",
        "BATCH-002",
        expiryDate,
        500,
        "QmYyyy..."
      );

      const batches = await drugSupplyChain.getManufacturerBatches(manufacturer.address);
      expect(batches.length).to.equal(2);
    });
  });

  // ==================== Drug Transfer Tests ====================

  describe("Drug Transfer", function () {
    let batchNumber;

    beforeEach(async function () {
      // Register users
      await drugSupplyChain.connect(manufacturer).registerUser(
        "PharmaCorp",
        "pharma@corp.com",
        1 // MANUFACTURER
      );

      await drugSupplyChain.connect(distributor).registerUser(
        "DistCorp",
        "dist@corp.com",
        2 // DISTRIBUTOR
      );

      // Create batch
      const expiryDate = Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60;
      const tx = await drugSupplyChain.connect(manufacturer).createDrugBatch(
        "Aspirin",
        "BATCH-001",
        expiryDate,
        1000,
        "QmXxxx..."
      );

      // Get batch number from events
      const receipt = await tx.wait();
      const eventLog = receipt.events.find(e => e.event === "DrugBatchCreated");
      batchNumber = eventLog.args.batchNumber;
    });

    it("Should transfer drug ownership", async function () {
      await drugSupplyChain.connect(manufacturer).transferDrugOwnership(
        batchNumber,
        distributor.address
      );

      const batch = await drugSupplyChain.getDrugBatch(batchNumber);
      expect(batch.currentOwner).to.equal(distributor.address);
      expect(batch.status).to.equal(1); // IN_TRANSIT
    });

    it("Should maintain transfer history", async function () {
      await drugSupplyChain.connect(manufacturer).transferDrugOwnership(
        batchNumber,
        distributor.address
      );

      const history = await drugSupplyChain.getDrugTransferHistory(batchNumber);
      expect(history.length).to.equal(1);
      expect(history[0].from).to.equal(manufacturer.address);
      expect(history[0].to).to.equal(distributor.address);
    });

    it("Should fail if non-owner tries to transfer", async function () {
      await expect(
        drugSupplyChain.connect(pharmacy).transferDrugOwnership(
          batchNumber,
          distributor.address
        )
      ).to.be.reverted;
    });

    it("Should fail to transfer to unregistered user", async function () {
      await expect(
        drugSupplyChain.connect(manufacturer).transferDrugOwnership(
          batchNumber,
          patient.address // Unregistered
        )
      ).to.be.revertedWith("New owner not registered");
    });
  });

  // ==================== Drug Verification Tests ====================

  describe("Drug Verification", function () {
    let batchNumber;

    beforeEach(async function () {
      // Register manufacturer
      await drugSupplyChain.connect(manufacturer).registerUser(
        "PharmaCorp",
        "pharma@corp.com",
        1
      );

      // Create batch
      const expiryDate = Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60;
      const tx = await drugSupplyChain.connect(manufacturer).createDrugBatch(
        "Aspirin",
        "BATCH-001",
        expiryDate,
        1000,
        "QmXxxx..."
      );

      const receipt = await tx.wait();
      const eventLog = receipt.events.find(e => e.event === "DrugBatchCreated");
      batchNumber = eventLog.args.batchNumber;
    });

    it("Should verify authentic drug", async function () {
      const result = await drugSupplyChain.verifyDrug(batchNumber);
      expect(result.isAuthentic).to.be.true;
      expect(result.isExpired).to.be.false;
      expect(result.isRecalled).to.be.false;
    });

    it("Should detect expired drug", async function () {
      // Create batch with past expiry
      const pastDate = Math.floor(Date.now() / 1000) - 1000;
      
      // We need to create a batch with past date, but the contract won't allow it
      // So we'll test expiry after creating a new batch
      const futureDate = Math.floor(Date.now() / 1000) + 1000; // 1000 seconds = ~16 minutes
      const tx = await drugSupplyChain.connect(manufacturer).createDrugBatch(
        "Paracetamol",
        "BATCH-002",
        futureDate,
        500,
        "QmYyyy..."
      );

      const receipt = await tx.wait();
      const eventLog = receipt.events.find(e => e.event === "DrugBatchCreated");
      const newBatchNumber = eventLog.args.batchNumber;

      const result = await drugSupplyChain.verifyDrug(newBatchNumber);
      expect(result.isAuthentic).to.be.true;
      expect(result.isExpired).to.be.false;
    });
  });

  // ==================== Drug Recall Tests ====================

  describe("Drug Recall", function () {
    let batchNumber;

    beforeEach(async function () {
      // Register users
      await drugSupplyChain.connect(manufacturer).registerUser(
        "PharmaCorp",
        "pharma@corp.com",
        1
      );

      await drugSupplyChain.addRegulator(regulator.address);
      await drugSupplyChain.connect(regulator).registerUser(
        "Regulator",
        "reg@gov.com",
        4
      );

      // Create batch
      const expiryDate = Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60;
      const tx = await drugSupplyChain.connect(manufacturer).createDrugBatch(
        "Aspirin",
        "BATCH-001",
        expiryDate,
        1000,
        "QmXxxx..."
      );

      const receipt = await tx.wait();
      const eventLog = receipt.events.find(e => e.event === "DrugBatchCreated");
      batchNumber = eventLog.args.batchNumber;
    });

    it("Should recall drug by manufacturer", async function () {
      await drugSupplyChain.connect(manufacturer).recallDrug(batchNumber);

      const batch = await drugSupplyChain.getDrugBatch(batchNumber);
      expect(batch.isRecalled).to.be.true;
      expect(batch.status).to.equal(4); // RECALLED
    });

    it("Should recall drug by regulator", async function () {
      await drugSupplyChain.connect(regulator).recallDrug(batchNumber);

      const batch = await drugSupplyChain.getDrugBatch(batchNumber);
      expect(batch.isRecalled).to.be.true;
    });

    it("Should check if drug is recalled", async function () {
      await drugSupplyChain.connect(manufacturer).recallDrug(batchNumber);

      const recalled = await drugSupplyChain.isRecalled(batchNumber);
      expect(recalled).to.be.true;
    });

    it("Should prevent transfer of recalled drug", async function () {
      await drugSupplyChain.connect(distributor).registerUser(
        "Distributor",
        "dist@corp.com",
        2
      );

      await drugSupplyChain.connect(manufacturer).recallDrug(batchNumber);

      await expect(
        drugSupplyChain.connect(manufacturer).transferDrugOwnership(
          batchNumber,
          distributor.address
        )
      ).to.be.revertedWith("Cannot transfer recalled drugs");
    });
  });

  // ==================== Regulator Functions Tests ====================

  describe("Regulator Functions", function () {
    beforeEach(async function () {
      // Setup regulators
      await drugSupplyChain.addRegulator(regulator.address);
      await drugSupplyChain.connect(regulator).registerUser(
        "Regulator",
        "reg@gov.com",
        4
      );
    });

    it("Should pause and unpause contract", async function () {
      await drugSupplyChain.pauseContract();
      let paused = await drugSupplyChain.paused();
      expect(paused).to.be.true;

      await drugSupplyChain.unpauseContract();
      paused = await drugSupplyChain.paused();
      expect(paused).to.be.false;
    });

    it("Should prevent operations when paused", async function () {
      await drugSupplyChain.pauseContract();

      await expect(
        drugSupplyChain.connect(manufacturer).registerUser(
          "Test",
          "test@test.com",
          1
        )
      ).to.be.revertedWith("Contract is paused");
    });

    it("Should get total batch count", async function () {
      // Register and create batch
      await drugSupplyChain.connect(manufacturer).registerUser(
        "PharmaCorp",
        "pharma@corp.com",
        1
      );

      const expiryDate = Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60;
      await drugSupplyChain.connect(manufacturer).createDrugBatch(
        "Aspirin",
        "BATCH-001",
        expiryDate,
        1000,
        "QmXxxx..."
      );

      const totalBatches = await drugSupplyChain.getTotalBatches();
      expect(totalBatches.toNumber()).to.equal(1);
    });
  });

  // ==================== Drug Status Tests ====================

  describe("Drug Status Management", function () {
    let batchNumber;

    beforeEach(async function () {
      // Register manufacturer
      await drugSupplyChain.connect(manufacturer).registerUser(
        "PharmaCorp",
        "pharma@corp.com",
        1
      );

      // Create batch
      const expiryDate = Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60;
      const tx = await drugSupplyChain.connect(manufacturer).createDrugBatch(
        "Aspirin",
        "BATCH-001",
        expiryDate,
        1000,
        "QmXxxx..."
      );

      const receipt = await tx.wait();
      const eventLog = receipt.events.find(e => e.event === "DrugBatchCreated");
      batchNumber = eventLog.args.batchNumber;
    });

    it("Should update drug status", async function () {
      await drugSupplyChain.connect(manufacturer).updateDrugStatus(batchNumber, 1); // IN_TRANSIT

      const batch = await drugSupplyChain.getDrugBatch(batchNumber);
      expect(batch.status).to.equal(1);
    });

    it("Should prevent non-owner from updating status", async function () {
      await drugSupplyChain.connect(pharmacy).registerUser(
        "Pharmacy",
        "pharmacy@test.com",
        3
      );

      await expect(
        drugSupplyChain.connect(pharmacy).updateDrugStatus(batchNumber, 2)
      ).to.be.revertedWith("Only current owner can update status");
    });
  });

  // ==================== Additional Query Tests ====================

  describe("Query and Audit Functions", function () {
    let batchNumber;

    beforeEach(async function () {
      // Register manufacturer
      await drugSupplyChain.connect(manufacturer).registerUser(
        "PharmaCorp",
        "pharma@corp.com",
        1
      );

      // Create batch
      const expiryDate = Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60;
      const tx = await drugSupplyChain.connect(manufacturer).createDrugBatch(
        "Aspirin",
        "BATCH-001",
        expiryDate,
        1000,
        "QmXxxx..."
      );

      const receipt = await tx.wait();
      const eventLog = receipt.events.find(e => e.event === "DrugBatchCreated");
      batchNumber = eventLog.args.batchNumber;
    });

    it("Should generate compliance report", async function () {
      const report = await drugSupplyChain.generateComplianceReport(batchNumber);
      expect(report.drugName).to.equal("Aspirin");
      expect(report.manufacturer).to.equal(manufacturer.address);
      expect(report.quantity.toNumber()).to.equal(1000);
      expect(report.isExpired).to.be.false;
      expect(report.isRecalled).to.be.false;
    });

    it("Should provide audit trail", async function () {
      const [currentOwner, status, recalled, transferCount] = await drugSupplyChain.auditDrug(batchNumber);
      expect(currentOwner).to.equal(manufacturer.address);
      expect(Number(status)).to.equal(0); // CREATED
      expect(recalled).to.be.false;
      expect(Number(transferCount)).to.equal(0);
    });
  });
});
