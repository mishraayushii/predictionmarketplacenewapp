
import hre from "hardhat";

async function main() {
    console.log("Deploying PredictionMarket...");

    const PredictionMarket = await hre.ethers.getContractFactory("PredictionMarket");
    const pm = await PredictionMarket.deploy();

    await pm.waitForDeployment();

    const address = await pm.getAddress();
    console.log("PredictionMarket deployed to:", address);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
