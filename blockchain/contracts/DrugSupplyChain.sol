// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title DrugSupplyChain
 * @dev Blockchain-based drug supply chain tracking system with role-based access control
 * @notice This contract manages drug batches, transfers, verification, and recall across a pharmaceutical supply chain
 */

contract DrugSupplyChain {
    
    // ============ Enums ============
    
    /**
     * @dev User roles in the supply chain
     */
    enum UserRole {
        SUPPLIER,      // 0 - Provides raw materials
        MANUFACTURER,  // 1 - Creates drug batches
        DISTRIBUTOR,   // 2 - Distributes to pharmacies
        PHARMACY,      // 3 - Dispenses to patients
        REGULATOR,     // 4 - Monitors compliance
        PATIENT        // 5 - End user
    }

    /**
     * @dev Drug batch status throughout supply chain
     */
    enum DrugStatus {
        CREATED,       // 0 - Just created by manufacturer
        IN_TRANSIT,    // 1 - Being transported
        IN_WAREHOUSE,  // 2 - Stored at distributor/pharmacy
        DISPENSED,     // 3 - Sold to patient
        RECALLED       // 4 - Recalled due to safety
    }

    // ============ Structs ============

    /**
     * @dev Represents a user in the supply chain
     */
    struct User {
        address walletAddress;
        string name;
        string email;
        UserRole role;
        bool isActive;
        uint256 registeredAt;
        uint256 lastUpdated;
    }

    /**
     * @dev Represents a drug batch in the supply chain
     */
    struct DrugBatch {
        uint256 batchNumber;
        string drugName;
        address currentOwner;
        address manufacturer;
        uint256 manufacturingDate;
        uint256 expiryDate;
        uint256 quantity;
        string ipfsHash; // For stored documents
        DrugStatus status;
        bool isRecalled;
        uint256 createdAt;
        uint256 lastUpdated;
    }

    /**
     * @dev Records a transfer in the supply chain
     */
    struct TransferRecord {
        address from;
        address to;
        uint256 timestamp;
        string location;
        string notes;
        DrugStatus status;
    }

    // ============ State Variables ============

    address public contractOwner;
    bool public paused = false;

    // User mappings
    mapping(address => User) public users;
    address[] public userAddresses;

    // Drug batch mappings
    mapping(uint256 => DrugBatch) public drugBatches;
    uint256[] public batchNumbers;

    // Transfer history mappings
    mapping(uint256 => TransferRecord[]) public transferHistory;

    // Regulator access mappings
    mapping(address => bool) public isRegulator;

    // Recalled drugs mapping
    mapping(uint256 => bool) public recalledDrugs;

    // ============ Events ============

    event UserRegistered(address indexed userAddress, string name, uint8 role);
    event UserRoleUpdated(address indexed userAddress, uint8 newRole);
    event DrugBatchCreated(uint256 indexed batchNumber, string drugName, address indexed manufacturer, uint256 quantity);
    event OwnershipTransferred(uint256 indexed batchNumber, address indexed from, address indexed to, string location);
    event DrugStatusChanged(uint256 indexed batchNumber, uint8 newStatus);
    event DrugRecalled(uint256 indexed batchNumber, string reason);
    event AuditLog(address indexed actor, string action, uint256 timestamp);

    // ============ Modifiers ============

    /**
     * @dev Ensures only contract owner can call the function
     */
    modifier onlyContractOwner() {
        require(msg.sender == contractOwner, "Only contract owner can call this");
        _;
    }

    /**
     * @dev Ensures only registered users can call the function
     */
    modifier onlyRegistered() {
        require(users[msg.sender].walletAddress != address(0), "User not registered");
        require(users[msg.sender].isActive, "User account is inactive");
        _;
    }

    /**
     * @dev Ensures only regulators can call the function
     */
    modifier onlyRegulator() {
        require(isRegulator[msg.sender] || msg.sender == contractOwner, "Only regulators can call this");
        _;
    }

    /**
     * @dev Ensures only manufacturers can call the function
     */
    modifier onlyManufacturer() {
        require(users[msg.sender].role == UserRole.MANUFACTURER, "Only manufacturers can call this");
        _;
    }

    /**
     * @dev Ensures only distributors can call the function
     */
    modifier onlyDistributor() {
        require(users[msg.sender].role == UserRole.DISTRIBUTOR, "Only distributors can call this");
        _;
    }

    /**
     * @dev Ensures only pharmacies can call the function
     */
    modifier onlyPharmacy() {
        require(users[msg.sender].role == UserRole.PHARMACY, "Only pharmacies can call this");
        _;
    }

    /**
     * @dev Ensures contract is not paused
     */
    modifier whenNotPaused() {
        require(!paused, "Contract is paused");
        _;
    }

    // ============ Constructor ============

    /**
     * @dev Initialize contract with owner
     */
    constructor() {
        contractOwner = msg.sender;
        isRegulator[msg.sender] = true;
    }

    // ============ User Management Functions ============

    /**
     * @dev Register a new user in the supply chain
     * @param _name User's name
     * @param _email User's email
     * @param _role User's role in the supply chain
     */
    function registerUser(string memory _name, string memory _email, uint8 _role) public whenNotPaused {
        require(users[msg.sender].walletAddress == address(0), "User already registered");
        require(_role <= 5, "Invalid role");
        require(bytes(_name).length > 0 && bytes(_email).length > 0, "Name and email required");

        User memory newUser = User({
            walletAddress: msg.sender,
            name: _name,
            email: _email,
            role: UserRole(_role),
            isActive: true,
            registeredAt: block.timestamp,
            lastUpdated: block.timestamp
        });

        users[msg.sender] = newUser;
        userAddresses.push(msg.sender);

        // Auto-promote to regulator if needed
        if (_role == uint8(UserRole.REGULATOR)) {
            isRegulator[msg.sender] = true;
        }

        emit UserRegistered(msg.sender, _name, _role);
        emit AuditLog(msg.sender, "User Registered", block.timestamp);
    }

    /**
     * @dev Update user's role (only owner or regulators)
     * @param _user User address
     * @param _newRole New role
     */
    function updateUserRole(address _user, uint8 _newRole) public onlyRegulator whenNotPaused {
        require(users[_user].walletAddress != address(0), "User not found");
        require(_newRole <= 5, "Invalid role");

        users[_user].role = UserRole(_newRole);
        users[_user].lastUpdated = block.timestamp;

        if (_newRole == uint8(UserRole.REGULATOR)) {
            isRegulator[_user] = true;
        }

        emit UserRoleUpdated(_user, _newRole);
        emit AuditLog(msg.sender, "User Role Updated", block.timestamp);
    }

    /**
     * @dev Get user details
     * @param _user User address
     */
    function getUser(address _user) public view returns (User memory) {
        require(users[_user].walletAddress != address(0), "User not found");
        return users[_user];
    }

    // ============ Drug Batch Functions ============

    /**
     * @dev Create a new drug batch (manufacturers only)
     * @param _drugName Name of the drug
     * @param _batchNumber Unique batch number
     * @param _expiryDate Expiry date timestamp
     * @param _quantity Number of units
     * @param _ipfsHash IPFS hash for documents
     */
    function createDrugBatch(
        string memory _drugName,
        string memory _batchNumber,
        uint256 _expiryDate,
        uint256 _quantity,
        string memory _ipfsHash
    ) public onlyManufacturer onlyRegistered whenNotPaused {
        require(_expiryDate > block.timestamp, "Expiry date must be in future");
        require(_quantity > 0, "Quantity must be > 0");
        require(bytes(_drugName).length > 0 && bytes(_batchNumber).length > 0, "Drug name and batch number required");

        uint256 batchNum = uint256(keccak256(abi.encodePacked(_batchNumber, block.timestamp)));

        DrugBatch memory newBatch = DrugBatch({
            batchNumber: batchNum,
            drugName: _drugName,
            currentOwner: msg.sender,
            manufacturer: msg.sender,
            manufacturingDate: block.timestamp,
            expiryDate: _expiryDate,
            quantity: _quantity,
            ipfsHash: _ipfsHash,
            status: DrugStatus.CREATED,
            isRecalled: false,
            createdAt: block.timestamp,
            lastUpdated: block.timestamp
        });

        drugBatches[batchNum] = newBatch;
        batchNumbers.push(batchNum);

        emit DrugBatchCreated(batchNum, _drugName, msg.sender, _quantity);
        emit AuditLog(msg.sender, "Drug Batch Created", block.timestamp);
    }

    /**
     * @dev Transfer drug batch ownership
     * @param _batchNumber Batch number
     * @param _newOwner New owner address
     */
    function transferDrugOwnership(
        uint256 _batchNumber,
        address _newOwner
    ) public onlyRegistered whenNotPaused {
        require(drugBatches[_batchNumber].currentOwner == msg.sender, "Only current owner can transfer");
        require(_newOwner != address(0), "Invalid new owner");
        require(users[_newOwner].walletAddress != address(0), "New owner not registered");
        require(!drugBatches[_batchNumber].isRecalled, "Cannot transfer recalled drugs");

        address previousOwner = drugBatches[_batchNumber].currentOwner;
        drugBatches[_batchNumber].currentOwner = _newOwner;
        drugBatches[_batchNumber].lastUpdated = block.timestamp;
        drugBatches[_batchNumber].status = DrugStatus.IN_TRANSIT;

        // Record transfer
        TransferRecord memory transfer = TransferRecord({
            from: previousOwner,
            to: _newOwner,
            timestamp: block.timestamp,
            location: "In Transit",
            notes: "Ownership transferred",
            status: DrugStatus.IN_TRANSIT
        });

        transferHistory[_batchNumber].push(transfer);

        emit OwnershipTransferred(_batchNumber, previousOwner, _newOwner, "In Transit");
        emit AuditLog(msg.sender, "Drug Ownership Transferred", block.timestamp);
    }

    /**
     * @dev Get drug batch details
     * @param _batchNumber Batch number
     */
    function getDrugBatch(uint256 _batchNumber) public view returns (DrugBatch memory) {
        require(drugBatches[_batchNumber].createdAt != 0, "Drug batch not found");
        return drugBatches[_batchNumber];
    }

    /**
     * @dev Get all batches for a manufacturer
     * @param _manufacturer Manufacturer address
     */
    function getManufacturerBatches(address _manufacturer) public view returns (uint256[] memory) {
        uint256 count = 0;
        
        // Count batches
        for (uint256 i = 0; i < batchNumbers.length; i++) {
            if (drugBatches[batchNumbers[i]].manufacturer == _manufacturer) {
                count++;
            }
        }

        // Collect batches
        uint256[] memory result = new uint256[](count);
        uint256 index = 0;
        for (uint256 i = 0; i < batchNumbers.length; i++) {
            if (drugBatches[batchNumbers[i]].manufacturer == _manufacturer) {
                result[index] = batchNumbers[i];
                index++;
            }
        }

        return result;
    }

    // ============ Verification Functions ============

    /**
     * @dev Verify drug authenticity, expiry, and recall status
     * @param _batchNumber Batch number
     */
    function verifyDrug(uint256 _batchNumber) public view returns (bool isAuthentic, bool isExpired, bool isRecalled) {
        require(drugBatches[_batchNumber].createdAt != 0, "Drug batch not found");

        DrugBatch memory batch = drugBatches[_batchNumber];

        isAuthentic = (batch.createdAt != 0 && batch.manufacturer != address(0));
        isExpired = (batch.expiryDate < block.timestamp);
        isRecalled = batch.isRecalled;

        return (isAuthentic, isExpired, isRecalled);
    }

    /**
     * @dev Get complete transfer history for a batch
     * @param _batchNumber Batch number
     */
    function getDrugTransferHistory(uint256 _batchNumber) public view returns (TransferRecord[] memory) {
        require(drugBatches[_batchNumber].createdAt != 0, "Drug batch not found");
        return transferHistory[_batchNumber];
    }

    /**
     * @dev Record a transfer event with location details
     * @param _batchNumber Batch number
     * @param _location Transfer location
     * @param _notes Additional notes
     */
    function recordTransfer(
        uint256 _batchNumber,
        string memory _location,
        string memory _notes
    ) public onlyRegistered whenNotPaused {
        require(drugBatches[_batchNumber].createdAt != 0, "Drug batch not found");
        require(!drugBatches[_batchNumber].isRecalled, "Cannot record transfer for recalled drugs");

        TransferRecord memory transfer = TransferRecord({
            from: drugBatches[_batchNumber].currentOwner,
            to: msg.sender,
            timestamp: block.timestamp,
            location: _location,
            notes: _notes,
            status: DrugStatus.IN_WAREHOUSE
        });

        transferHistory[_batchNumber].push(transfer);
        drugBatches[_batchNumber].status = DrugStatus.IN_WAREHOUSE;
        drugBatches[_batchNumber].lastUpdated = block.timestamp;

        emit OwnershipTransferred(_batchNumber, drugBatches[_batchNumber].currentOwner, msg.sender, _location);
        emit AuditLog(msg.sender, "Transfer Recorded", block.timestamp);
    }

    // ============ Recall Functions ============

    /**
     * @dev Recall a drug batch (manufacturers and regulators only)
     * @param _batchNumber Batch number
     */
    function recallDrug(uint256 _batchNumber) public onlyRegistered whenNotPaused {
        require(drugBatches[_batchNumber].createdAt != 0, "Drug batch not found");
        require(
            msg.sender == drugBatches[_batchNumber].manufacturer || isRegulator[msg.sender],
            "Only manufacturer or regulator can recall"
        );

        drugBatches[_batchNumber].isRecalled = true;
        drugBatches[_batchNumber].status = DrugStatus.RECALLED;
        drugBatches[_batchNumber].lastUpdated = block.timestamp;
        recalledDrugs[_batchNumber] = true;

        emit DrugRecalled(_batchNumber, "Drug batch recalled");
        emit AuditLog(msg.sender, "Drug Recalled", block.timestamp);
    }

    /**
     * @dev Check if a drug is recalled
     * @param _batchNumber Batch number
     */
    function isRecalled(uint256 _batchNumber) public view returns (bool) {
        return recalledDrugs[_batchNumber];
    }

    // ============ Status Update Functions ============

    /**
     * @dev Update drug batch status
     * @param _batchNumber Batch number
     * @param _newStatus New status
     */
    function updateDrugStatus(uint256 _batchNumber, uint8 _newStatus) public onlyRegistered whenNotPaused {
        require(drugBatches[_batchNumber].createdAt != 0, "Drug batch not found");
        require(_newStatus <= 4, "Invalid status");
        require(drugBatches[_batchNumber].currentOwner == msg.sender, "Only current owner can update status");
        require(!drugBatches[_batchNumber].isRecalled, "Cannot update status of recalled drugs");

        drugBatches[_batchNumber].status = DrugStatus(_newStatus);
        drugBatches[_batchNumber].lastUpdated = block.timestamp;

        emit DrugStatusChanged(_batchNumber, _newStatus);
        emit AuditLog(msg.sender, "Drug Status Updated", block.timestamp);
    }

    // ============ Administrative Functions ============

    /**
     * @dev Pause contract (owner only)
     */
    function pauseContract() public onlyContractOwner {
        paused = true;
    }

    /**
     * @dev Unpause contract (owner only)
     */
    function unpauseContract() public onlyContractOwner {
        paused = false;
    }

    /**
     * @dev Add a regulator (owner only)
     * @param _regulator Regulator address
     */
    function addRegulator(address _regulator) public onlyContractOwner {
        require(_regulator != address(0), "Invalid regulator address");
        isRegulator[_regulator] = true;
    }

    /**
     * @dev Remove a regulator (owner only)
     * @param _regulator Regulator address
     */
    function removeRegulator(address _regulator) public onlyContractOwner {
        isRegulator[_regulator] = false;
    }

    /**
     * @dev Deactivate user account (owner only)
     * @param _user User address
     */
    function deactivateUser(address _user) public onlyContractOwner {
        require(users[_user].walletAddress != address(0), "User not found");
        users[_user].isActive = false;
        users[_user].lastUpdated = block.timestamp;
    }

    /**
     * @dev Reactivate user account (owner only)
     * @param _user User address
     */
    function reactivateUser(address _user) public onlyContractOwner {
        require(users[_user].walletAddress != address(0), "User not found");
        users[_user].isActive = true;
        users[_user].lastUpdated = block.timestamp;
    }

    // ============ Query Functions ============

    /**
     * @dev Get total number of drug batches
     */
    function getTotalBatches() public view returns (uint256) {
        return batchNumbers.length;
    }

    /**
     * @dev Get total number of registered users
     */
    function getTotalUsers() public view returns (uint256) {
        return userAddresses.length;
    }

    /**
     * @dev Generate compliance report for a batch
     * @param _batchNumber Batch number
     */
    function generateComplianceReport(uint256 _batchNumber) public view returns (
        string memory drugName,
        address manufacturer,
        uint256 quantity,
        bool isExpired,
        bool isRecalled
    ) {
        require(drugBatches[_batchNumber].createdAt != 0, "Drug batch not found");
        
        DrugBatch memory batch = drugBatches[_batchNumber];
        bool expired = batch.expiryDate < block.timestamp;
        
        return (batch.drugName, batch.manufacturer, batch.quantity, expired, batch.isRecalled);
    }

    /**
     * @dev Audit trail function to track all major actions
     */
    function auditDrug(uint256 _batchNumber) public view returns (
        address currentOwner,
        DrugStatus status,
        bool recalled,
        uint256 transferCount
    ) {
        require(drugBatches[_batchNumber].createdAt != 0, "Drug batch not found");
        
        DrugBatch memory batch = drugBatches[_batchNumber];
        return (batch.currentOwner, batch.status, batch.isRecalled, transferHistory[_batchNumber].length);
    }
}
