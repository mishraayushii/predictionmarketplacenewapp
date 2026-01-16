import { ethers } from 'ethers';

const CONTRACT_ADDRESS = "0x7f54Ac9a04Bf7E6C9849C591158a302c24cFF6C4";
const CONTRACT_ABI = [
    "function createMarket(string memory _question, uint256 _duration)",
    "function marketCount() view returns (uint256)"
];

const PRIVATE_KEY = "43e1140515feb52facfa16a9ae7346b787942773e88ade66e33f6b1dceeef292";
const RPC_URL = "https://rpc-testnet.qubetics.work";

async function createInstantMarket() {
    console.log("🚀 Creating 60-second market for INSTANT testing...");
    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
    const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, wallet);

    const tx = await contract.createMarket("TEST: Super Fast 60s Market", 60);
    await tx.wait();

    const count = await contract.marketCount();
    console.log(`✅ Market #8 Created!`);
}

createInstantMarket().catch(console.error);
