// Create a test market that expires in 2 minutes for testing resolution
import { ethers } from 'ethers';

const CONTRACT_ADDRESS = "0x7f54Ac9a04Bf7E6C9849C591158a302c24cFF6C4";
const CONTRACT_ABI = [
    "function createMarket(string memory _question, uint256 _duration)",
    "function marketCount() view returns (uint256)"
];

const PRIVATE_KEY = "43e1140515feb52facfa16a9ae7346b787942773e88ade66e33f6b1dceeef292";
const RPC_URL = "https://rpc-testnet.qubetics.work";

async function createTestMarket() {
    console.log("Creating test market...");
    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
    const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, wallet);

    const duration = 120; // 2 minutes (120 seconds)
    const question = "TEST: Will this resolve in 2 minutes?";

    console.log(`Creating market: "${question}"`);
    console.log(`Duration: ${duration} seconds (2 minutes)`);

    const tx = await contract.createMarket(question, duration);
    console.log(`Transaction sent: ${tx.hash}`);

    const receipt = await tx.wait();
    console.log(`✅ Market created! Block: ${receipt.blockNumber}`);

    const count = await contract.marketCount();
    console.log(`\nMarket ID: ${count}`);
    console.log(`Wait 2 minutes, then you can resolve it!`);
    console.log(`\nSteps to test:`);
    console.log(`1. Place a bet on this market now`);
    console.log(`2. Wait ~2 minutes`);
    console.log(`3. Go to /admin and resolve the market`);
    console.log(`4. Go back to the market and claim your winnings!`);
}

createTestMarket().catch(console.error);
