/**
 * Hardhat Test Runner Configuration
 * Complete test execution with coverage reporting
 */

const config = {
  // Network configurations
  networks: {
    hardhat: {
      chainId: 1337,
      allowUnlimitedContractSize: true,
      // Increase timeout for performance tests
      timeout: 300000 // 5 minutes
    },
    localhost: {
      url: 'http://127.0.0.1:8545'
    }
  },

  // Solidity compiler settings
  solidity: {
    version: '0.8.20',
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },

  // Paths configuration
  paths: {
    sources: './contracts',
    tests: './test',
    cache: './cache',
    artifacts: './artifacts'
  },

  // Mocha test runner settings
  mocha: {
    timeout: 300000, // 5 minute timeout for tests
    slow: 5000, // Mark tests as slow if > 5s
    bail: false, // Don't stop on first failure
    reporter: 'spec', // Spec reporter for clear output
    reporterOptions: {
      reportDir: './test-results',
      reportFilename: 'test-report.html'
    }
  },

  // Gas settings
  gasReporter: {
    enabled: true,
    currency: 'USD',
    outputFile: 'gas-report.txt',
    noColors: true,
    coinmarketcap: process.env.COINMARKETCAP_API_KEY || ''
  },

  // Coverage settings
  coverage: {
    enabled: true,
    all: true,
    include: ['contracts/**/*.sol'],
    exclude: ['contracts/mocks/**/*.sol', 'contracts/test/**/*.sol'],
    skipFiles: ['contracts/migrations/**'],
    reports: ['lcov', 'text', 'text-summary', 'html'],
    reportDir: './coverage'
  }
};

/**
 * Test Suite Execution Order:
 * 
 * 1. Unit Tests (Fast - ~1-2 minutes)
 *    - METMAK.test.js (Token contract unit tests)
 *    - walletInitialization.test.js (Wallet service unit tests)
 * 
 * 2. Integration Tests (Medium - ~2-3 minutes)
 *    - integration.test.js (Complete workflow testing)
 * 
 * 3. Security Tests (Critical - ~2-3 minutes)
 *    - security.test.js (Attack prevention, authorization)
 * 
 * 4. Performance Tests (Load testing - ~3-5 minutes)
 *    - performance.test.js (Throughput, scalability)
 * 
 * Total execution time: 8-13 minutes
 * Total tests: ~50+ test cases
 */

/**
 * Commands to run tests:
 * 
 * 1. Run all tests:
 *    npx hardhat test
 * 
 * 2. Run specific test file:
 *    npx hardhat test test/METMAK.test.js
 * 
 * 3. Run with gas reporting:
 *    REPORT_GAS=true npx hardhat test
 * 
 * 4. Run with coverage:
 *    npx hardhat coverage
 * 
 * 5. Run specific test suite:
 *    npx hardhat test test/security.test.js --grep "Double-Spending"
 * 
 * 6. Run with detailed output:
 *    npx hardhat test --verbose
 * 
 * 7. Run tests in watch mode (requires npm package):
 *    npx hardhat watch test
 */

/**
 * Expected Test Results Summary:
 * 
 * METMAK Token Contract Tests (14 tests)
 * ✓ Deployment (3 tests)
 *   - Name/symbol verification
 *   - Treasury address setup
 *   - Decimals configuration
 * 
 * ✓ User Wallet Initialization (5 tests)
 *   - 100 METMAK initialization
 *   - UserWalletInitialized event
 *   - Double initialization prevention
 *   - Zero address prevention
 *   - Account tracking
 * 
 * ✓ Minting (3 tests)
 *   - Standard mint authorization
 *   - Batch mint functionality
 * 
 * ✓ Token Transfers (3 tests)
 *   - 3% fee deduction
 *   - FeeCollected event
 *   - Fee calculations
 * 
 * ✓ Initial Balance Verification (2 tests)
 *   - 100 token initialization
 *   - Decimal formatting
 * 
 * Wallet Initialization Service Tests (14 tests)
 * ✓ Wallet Creation (3 tests)
 * ✓ Balance Initialization (3 tests)
 * ✓ Blockchain Interaction (2 tests)
 * ✓ MetaMask Integration (2 tests)
 * ✓ Balance Verification (2 tests)
 * ✓ Wallet Management (2 tests)
 * 
 * Integration Tests (~15 tests)
 * ✓ User Registration Flow
 * ✓ Wallet Balance Verification
 * ✓ Token Transfer Flow
 * ✓ MetaMask Linking
 * ✓ Multi-User System
 * ✓ Error Handling
 * ✓ Transaction History
 * ✓ Wallet Security
 * 
 * Security Tests (~25 tests)
 * ✓ Double-Spending Prevention (3 tests)
 * ✓ Wallet Initialization Security (4 tests)
 * ✓ Transfer Authorization (3 tests)
 * ✓ Blacklist Security (5 tests)
 * ✓ Fee Security (4 tests)
 * ✓ Pause/Resume Security (3 tests)
 * ✓ Balance Verification (2 tests)
 * ✓ Signature & Message Verification (2 tests)
 * ✓ Input Validation (3 tests)
 * 
 * Performance Tests (~12 tests)
 * ✓ Wallet Initialization Performance
 * ✓ Token Transfer Performance
 * ✓ Memory & Gas Usage
 * ✓ Throughput Analysis
 * ✓ Stress Testing
 * ✓ Scalability Summary
 * 
 * TOTAL: ~65+ test cases covering:
 * - Core token functionality
 * - Wallet management
 * - User workflows
 * - Security & attacks
 * - Performance & load
 * - Error handling
 * - Integration scenarios
 */

/**
 * Success Criteria:
 * - All tests pass (100% pass rate)
 * - All ₹100 METMAK initializations verified
 * - No double-spending detected
 * - No unauthorized access permitted
 * - Performance meets SLA (throughput > 0.5 txs/sec)
 * - Gas usage within budget
 * - Test coverage > 95%
 */

module.exports = config;
