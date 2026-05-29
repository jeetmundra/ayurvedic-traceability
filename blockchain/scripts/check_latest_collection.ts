import { ethers } from "hardhat";
import { AyurvedicHerbTraceability } from "../typechain-types";
import * as dotenv from "dotenv";
import * as path from "path";
import * as fs from "fs";

async function main() {
    // Read contract address from .env.local
    const envPath = path.resolve(__dirname, "../../.env.local");
    const envFile = fs.readFileSync(envPath, "utf8");
    const match = envFile.match(/NEXT_PUBLIC_CONTRACT_ADDRESS=(0x[a-fA-F0-9]{40})/);
    if (!match) {
        throw new Error("Could not find NEXT_PUBLIC_CONTRACT_ADDRESS in .env.local");
    }
    const contractAddress = match[1];
    console.log("Checking contract at address:", contractAddress);

    const UseFactory = await ethers.getContractFactory("AyurvedicHerbTraceability");
    const contract = UseFactory.attach(contractAddress) as AyurvedicHerbTraceability;

    const nextColId = await contract.nextCollectionId();
    console.log("Total collections on contract (nextCollectionId):", nextColId.toString());

    for (let i = 0; i < Number(nextColId); i++) {
        try {
            const col = await contract.collections(i);
            console.log(`\nCollection #${i}:`);
            console.log(`  Collector:   ${col.collector}`);
            console.log(`  Species:     ${col.species}`);
            console.log(`  Quantity:    ${col.quantity.toString()} kg`);
            console.log(`  Location:    ${col.locationData}`);
            console.log(`  Image / IPFS: ${col.ipfsHash}`);
            console.log(`  Timestamp:   ${new Date(Number(col.timestamp) * 1000).toLocaleString()}`);
        } catch (e: any) {
            console.log(`Error fetching collection #${i}:`, e.message);
        }
    }

    const nextBtId = await contract.nextBatchId();
    console.log("\nTotal batches on contract (nextBatchId):", nextBtId.toString());

    for (let i = 0; i < Number(nextBtId); i++) {
        try {
            const batch = await contract.getBatchDetails(i);
            console.log(`\nBatch #${i}:`);
            console.log(`  Parent Collections: ${batch.parentCollectionIds.toString()}`);
            console.log(`  Current Status:     ${batch.currentStatus}`);
            console.log(`  Current Handler:    ${batch.currentHandler}`);
            console.log(`  Is Finalized:       ${batch.isFinalized}`);

            const history = await contract.getProcessingHistory(i);
            console.log(`  Processing Steps (${history.length}):`);
            history.forEach((step, idx) => {
                console.log(`    Step [${idx}]: ${step.processType} by ${step.processor} (${new Date(Number(step.timestamp) * 1000).toLocaleString()})`);
            });

            const tests = await contract.getQualityTests(i);
            console.log(`  Quality Tests (${tests.length}):`);
            tests.forEach((test, idx) => {
                console.log(`    Test [${idx}]: ${test.testType} - Passed: ${test.passed} by ${test.lab}`);
            });
        } catch (e: any) {
            console.log(`Error fetching batch #${i}:`, e.message);
        }
    }
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
