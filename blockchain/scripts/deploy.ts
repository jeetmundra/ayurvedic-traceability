import { ethers } from "hardhat";

async function main() {
    const [deployer] = await ethers.getSigners();

    console.log("Deploying contracts with the account:", deployer.address);

    const AyurvedicHerbTraceability = await ethers.getContractFactory("AyurvedicHerbTraceability");
    const contract = await AyurvedicHerbTraceability.deploy();

    await contract.waitForDeployment();

    console.log("AyurvedicHerbTraceability deployed to:", await contract.getAddress());
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
