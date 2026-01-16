import { ethers } from 'ethers';

const CONTRACT_ADDRESS = "0x7f54Ac9a04Bf7E6C9849C591158a302c24cFF6C4";
const CONTRACT_ABI = [
    "function createMarket(string memory _question, uint256 _duration)",
    "function marketCount() view returns (uint256)"
];

const PRIVATE_KEY = "43e1140515feb52facfa16a9ae7346b787942773e88ade66e33f6b1dceeef292";
const RPC_URL = "https://rpc-testnet.qubetics.work";

const testMarkets = [
    { question: "TEST: Who will win the coin toss? (Short)", duration: 300 }, // 5 mins
    { question: "TEST: Will it rain in London today? (Medium)", duration: 600 }, // 10 mins
    { question: "TEST: Will Bitcoin hit $100k today? (Realtime)", duration: 900 }, // 15 mins
];

async function seedShortMarkets() {
    console.log("🚀 Seeding FAST markets for immediate testing...");
    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
    const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, wallet);

    for (const m of testMarkets) {
        console.log(`Creating: "${m.question}" (${m.duration / 60} mins)`);
        try {
            const tx = await contract.createMarket(m.question, m.duration);
            await tx.wait();
            console.log(`  ✅ Created on-chain`);
        } catch (e) {
            console.error(`  ❌ Failed: ${e.message}`);
        }
    }

    const count = await contract.marketCount();
    console.log(`\n✅ Done! Total markets on-chain: ${count}`);
}

seedShortMarkets().catch(console.error);
