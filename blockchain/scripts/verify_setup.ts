import { ethers } from "hardhat";
import { AyurvedicHerbTraceability } from "../typechain-types";

async function main() {
    const [, , , manufacturer] = await ethers.getSigners();
    const contractAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

    console.log("Checking contract at:", contractAddress);

    const UseFactory = await ethers.getContractFactory("AyurvedicHerbTraceability");
    const contract = UseFactory.attach(contractAddress) as AyurvedicHerbTraceability;

    // Check Role
    const MANUFACTURER_ROLE = await contract.MANUFACTURER_ROLE();
    const hasRole = await contract.hasRole(MANUFACTURER_ROLE, manufacturer.address);
    console.log(`Manufacturer (${manufacturer.address}) has role? ${hasRole}`);

    // Check Batch
    try {
        const batch = await contract.getBatchDetails(0);
        console.log(`Batch 0 exists. Status: ${batch.currentStatus}`);
    } catch {
        console.log("Batch 0 does NOT exist or error fetching.");
    }

    // Try finalizing directly via script to see error
    if (hasRole) {
        console.log("Attempting finalize via script...");
        try {
            const tx = await contract.connect(manufacturer).finalizeBatch(0);
            await tx.wait();
            console.log("Finalize Success!");
        } catch (e: unknown) {
            if (e instanceof Error) {
                console.log("Finalize Failed:", e.message);
            } else {
                console.log("Finalize Failed:", e);
            }
        }
    }
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
