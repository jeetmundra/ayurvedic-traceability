import { ethers } from "hardhat";
import { AyurvedicHerbTraceability } from "../typechain-types";

async function main() {
    const [admin, , , manufacturer] = await ethers.getSigners();
    // admin is Account 0
    // manufacturer is Account 3 (0x90F...)

    const contractAddress = "0x3Aa5ebB10DC797CAC828524e59A333d0A371443c";
    console.log("Fixing roles on:", contractAddress);

    const UseFactory = await ethers.getContractFactory("AyurvedicHerbTraceability");
    const contract = UseFactory.attach(contractAddress) as AyurvedicHerbTraceability;

    const MANUFACTURER_ROLE = await contract.MANUFACTURER_ROLE();

    console.log(`Granting MANUFACTURER_ROLE to ${manufacturer.address}...`);

    // Connect as admin (default signer is admin)
    const tx = await contract.connect(admin).grantRole(MANUFACTURER_ROLE, manufacturer.address);
    await tx.wait();

    const hasRole = await contract.hasRole(MANUFACTURER_ROLE, manufacturer.address);
    console.log(`Role granted? ${hasRole}`);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});
