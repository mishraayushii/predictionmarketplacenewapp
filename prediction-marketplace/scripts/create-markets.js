// Admin utility to create markets on-chain
// Run this script once to sync DB markets to blockchain

import { ethers } from 'ethers';

const CONTRACT_ADDRESS = "0x7f54Ac9a04Bf7E6C9849C591158a302c24cFF6C4";
const CONTRACT_ABI = [
    "function marketCount() view returns (uint256)",
    "function createMarket(string memory _question, uint256 _duration)",
    "function placeBet(uint256 _marketId, bool _isYes) payable",
    "function resolveMarket(uint256 _marketId, bool _outcome)",
    "function claimWinnings(uint256 _marketId)",
    "function markets(uint256) view returns (uint256 id, string question, uint256 endTime, uint8 state, bool outcome, uint256 totalYesAmount, uint256 totalNoAmount)",
    "event MarketCreated(uint256 id, string question, uint256 endTime)",
    "event BetPlaced(uint256 marketId, address user, bool isYes, uint256 amount)",
    "event MarketResolved(uint256 marketId, bool outcome)",
    "event WinningsClaimed(uint256 marketId, address user, uint256 amount)"
];

const PRIVATE_KEY = "43e1140515feb52facfa16a9ae7346b787942773e88ade66e33f6b1dceeef292";
const RPC_URL = "https://rpc-testnet.qubetics.work";

// Sample markets to create
const markets = [
    { question: "Will Bitcoin reach $100k in 2026?", duration: 30 * 24 * 60 * 60 }, // 30 days
    { question: "Will SpaceX land on Mars by 2027?", duration: 60 * 24 * 60 * 60 }, // 60 days
    { question: "Will Apple launch AR glasses in 2026?", duration: 45 * 24 * 60 * 60 }, // 45 days
];

async function createMarkets() {
    console.log("Connecting to Qubetics Testnet...");
    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
    const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, wallet);

    console.log("Creating markets on-chain...\n");

    for (let i = 0; i < markets.length; i++) {
        const { question, duration } = markets[i];
        console.log(`[${i + 1}/${markets.length}] Creating: "${question}"`);

        try {
            const tx = await contract.createMarket(question, duration);
            console.log(`  Transaction sent: ${tx.hash}`);

            const receipt = await tx.wait();
            console.log(`  ✅ Market created! Block: ${receipt.blockNumber}\n`);
        } catch (error) {
            console.error(`  ❌ Failed:`, error.message, '\n');
        }
    }

    // Verify market count
    const count = await contract.marketCount();
    console.log(`\n✅ Total markets on-chain: ${count}`);
}

createMarkets().catch(console.error);
