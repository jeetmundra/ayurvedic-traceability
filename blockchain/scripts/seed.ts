import { ethers } from "hardhat";
import { AyurvedicHerbTraceability } from "../typechain-types";

async function main() {
    // aligning with Dashboard DEMO_ACCOUNTS
    // 0: Farmer (Admin), 1: Processor, 2: Lab, 3: Manufacturer
    const [farmer, processor, lab, manufacturer] = await ethers.getSigners();

    console.log("Deploying contracts with the account:", farmer.address);

    const AyurvedicHerbTraceabilityFactory = await ethers.getContractFactory("AyurvedicHerbTraceability");
    const contract = await AyurvedicHerbTraceabilityFactory.deploy() as AyurvedicHerbTraceability;

    await contract.waitForDeployment();
    const contractAddress = await contract.getAddress();
    console.log("AyurvedicHerbTraceability deployed to:", contractAddress);

    // Grant Roles
    const FARMER_ROLE = await contract.FARMER_ROLE();
    const PROCESSOR_ROLE = await contract.PROCESSOR_ROLE();
    const LAB_ROLE = await contract.LAB_ROLE();
    const MANUFACTURER_ROLE = await contract.MANUFACTURER_ROLE();

    await contract.grantRole(FARMER_ROLE, farmer.address);
    console.log("Granted FARMER_ROLE to:", farmer.address);

    await contract.grantRole(PROCESSOR_ROLE, processor.address);
    console.log("Granted PROCESSOR_ROLE to:", processor.address);

    await contract.grantRole(LAB_ROLE, lab.address);
    console.log("Granted LAB_ROLE to:", lab.address);

    await contract.grantRole(MANUFACTURER_ROLE, manufacturer.address);
    console.log("Granted MANUFACTURER_ROLE to:", manufacturer.address);

    // 1. Farmer records collection
    console.log("\n--- Step 1: Farmer Records Collection ---");
    const tx1 = await contract.connect(farmer).recordCollection(
        "28.6139, 77.2090", // New Delhi coordinates
        "Ashwagandha (Withania somnifera)",
        100, // 100kg
        "/ashwagandha.png"
    );
    await tx1.wait();
    // Get event logs to find ID? Or just assume 0.
    const collectionId = 0;
    console.log(`Collection recorded with ID: ${collectionId}`);


    // 2. Processor creates batch
    console.log("\n--- Step 2: Processor Creates Batch ---");
    const tx2 = await contract.connect(processor).createBatch([collectionId]);
    await tx2.wait();
    const batchId = 0;
    console.log(`Batch created with ID: ${batchId}`);

    // 3. Processor adds processing step
    console.log("\n--- Step 3: Processor Adds Processing Step ---");
    const tx3 = await contract.connect(processor).addProcessingStep(
        batchId,
        "Drying & Cleaning",
        "ipfs://QmProcessingDataHash"
    );
    await tx3.wait();
    console.log("Processing step 'Drying & Cleaning' added.");

    // 4. Lab adds quality test
    console.log("\n--- Step 4: Lab Adds Quality Test ---");
    const tx4 = await contract.connect(lab).addQualityTest(
        batchId,
        "Heavy Metals Analysis",
        true, // Passed
        '{"lead": "0.01ppm", "mercury": "0.001ppm"}'
    );
    await tx4.wait();
    console.log("Quality test 'Heavy Metals Analysis' added.");

    // 5. Manufacturer finalizes
    console.log("\n--- Step 5: Manufacturer Finalizes Batch ---");
    const tx5 = await contract.connect(manufacturer).finalizeBatch(batchId);
    await tx5.wait();
    console.log("Batch finalized.");

    console.log("\n--- Seed Complete ---");
    console.log("Contract Address:", contractAddress);
    console.log("Batch ID:", batchId);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
