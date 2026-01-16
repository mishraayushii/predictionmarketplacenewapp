const { ethers } = require("ethers");

const CONTRACT_ADDRESS = "0x7f54Ac9a04Bf7E6C9849C591158a302c24cFF6C4";
const CONTRACT_ABI = [
    "function createMarket(string memory _question, uint256 _duration)",
    "function marketCount() view returns (uint256)"
];

const PRIVATE_KEY = "43e1140515feb52facfa16a9ae7346b787942773e88ade66e33f6b1dceeef292";
const RPC_URL = "https://rpc-testnet.qubetics.work";

const NEW_MARKETS = [
    {
        question: "Will Bitcoin hit $100,000 by the end of next week?",
        duration: 604800, // 7 days
        category: "Crypto",
        image: "https://cryptologos.cc/logos/bitcoin-btc-logo.png"
    },
    {
        question: "Will India win the next T20 match against South Africa?",
        duration: 172800, // 2 days
        category: "Sports",
        image: "https://api.dicebear.com/7.x/identicon/svg?seed=cricket"
    },
    {
        question: "Will SpaceX complete its next Starship test flight within 48 hours?",
        duration: 172800, // 2 days
        category: "Science",
        image: "https://api.dicebear.com/7.x/identicon/svg?seed=spacex"
    },
    {
        question: "Will the next iPhone be announced to have a 'Titanium' frame?",
        duration: 2592000, // 30 days
        category: "Science",
        image: "https://api.dicebear.com/7.x/identicon/svg?seed=apple"
    },
    {
        question: "Will GTA VI trailer reach 200M views by tomorrow?",
        duration: 86400, // 1 day
        category: "Gaming",
        image: "https://api.dicebear.com/7.x/identicon/svg?seed=gta"
    },
    {
        question: "Will Ethereum hit $4,000 before Sunday?",
        duration: 259200, // 3 days
        category: "Crypto",
        image: "https://cryptologos.cc/logos/ethereum-eth-logo.png"
    },
    {
        question: "Will there be a new COVID-19 variant of concern named by WHO this month?",
        duration: 1296000, // 15 days
        category: "Science",
        image: "https://api.dicebear.com/7.x/identicon/svg?seed=who"
    },
    {
        question: "Will Real Madrid win their next match against Barcelona?",
        duration: 43200, // 12 hours
        category: "Sports",
        image: "https://api.dicebear.com/7.x/identicon/svg?seed=football"
    },
    {
        question: "Will the stock market (S&P 500) close green today?",
        duration: 28800, // 8 hours
        category: "General",
        image: "https://api.dicebear.com/7.x/identicon/svg?seed=stocks"
    },
    {
        question: "Will the next major AI model be released by OpenAI within 72 hours?",
        duration: 259200, // 3 days
        category: "Science",
        image: "https://api.dicebear.com/7.x/identicon/svg?seed=ai"
    }
];

async function seed() {
    console.log("🚀 Seeding a DIVERSE set of new markets...");
    const provider = new ethers.JsonRpcProvider(RPC_URL);
    const wallet = new ethers.Wallet(PRIVATE_KEY, provider);
    const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, wallet);

    for (const m of NEW_MARKETS) {
        console.log(`Creating Market: "${m.question}"...`);
        try {
            const tx = await contract.createMarket(m.question, m.duration);
            await tx.wait();

            const count = await contract.marketCount();
            const id = count.toString();

            const endTime = new Date(Date.now() + m.duration * 1000).toISOString();

            // Sync with local DB
            const response = await fetch("http://localhost:3000/api/markets", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    id: id,
                    question: m.question,
                    endTime: endTime,
                    category: m.category,
                    image: m.image
                })
            });

            if (response.ok) {
                console.log(`✅ Market #${id} Synced with DB!`);
            } else {
                console.log(`⚠️ Market #${id} created on-chain but DB sync failed.`);
            }
        } catch (err) {
            console.error(`❌ Failed to create/sync "${m.question}":`, err.message);
        }
    }

    console.log(`✨ All new markets processed!`);
}

seed().catch(console.error);
