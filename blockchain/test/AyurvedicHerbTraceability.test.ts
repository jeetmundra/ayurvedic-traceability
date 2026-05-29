import {
    time,
    loadFixture,
} from "@nomicfoundation/hardhat-toolbox/network-helpers";
import { anyValue } from "@nomicfoundation/hardhat-chai-matchers/withArgs";
import { expect } from "chai";
import { ethers } from "hardhat";
import { AyurvedicHerbTraceability } from "../typechain-types";

describe("AyurvedicHerbTraceability", function () {
    async function deployTraceabilityFixture() {
        const [owner, farmer, processor, lab, manufacturer] = await ethers.getSigners();

        const AyurvedicHerbTraceabilityFactory = await ethers.getContractFactory("AyurvedicHerbTraceability");
        const traceability = await AyurvedicHerbTraceabilityFactory.deploy() as AyurvedicHerbTraceability;

        const FARMER_ROLE = await traceability.FARMER_ROLE();
        const PROCESSOR_ROLE = await traceability.PROCESSOR_ROLE();
        const LAB_ROLE = await traceability.LAB_ROLE();
        const MANUFACTURER_ROLE = await traceability.MANUFACTURER_ROLE();

        await traceability.grantRole(FARMER_ROLE, farmer.address);
        await traceability.grantRole(PROCESSOR_ROLE, processor.address);
        await traceability.grantRole(LAB_ROLE, lab.address);
        await traceability.grantRole(MANUFACTURER_ROLE, manufacturer.address);

        return { traceability, owner, farmer, processor, lab, manufacturer, FARMER_ROLE, PROCESSOR_ROLE };
    }

    describe("Deployment", function () {
        it("Should set the right owner", async function () {
            const { traceability, owner } = await loadFixture(deployTraceabilityFixture);
            const DEFAULT_ADMIN_ROLE = await traceability.DEFAULT_ADMIN_ROLE();
            expect(await traceability.hasRole(DEFAULT_ADMIN_ROLE, owner.address)).to.equal(true);
        });

        it("Should grant roles correctly", async function () {
            const { traceability, farmer, FARMER_ROLE } = await loadFixture(deployTraceabilityFixture);
            expect(await traceability.hasRole(FARMER_ROLE, farmer.address)).to.equal(true);
        });
    });

    describe("Collection", function () {
        it("Should allow farmer to record collection", async function () {
            const { traceability, farmer } = await loadFixture(deployTraceabilityFixture);

            await expect(traceability.connect(farmer).recordCollection("LocA", "HerbA", 100, "HashA"))
                .to.emit(traceability, "CollectionRecorded")
                .withArgs(0, farmer.address, "HerbA");

            const collection = await traceability.collections(0);
            expect(collection.species).to.equal("HerbA");
        });

        it("Should fail if non-farmer tries to record collection", async function () {
            const { traceability, processor } = await loadFixture(deployTraceabilityFixture);
            await expect(traceability.connect(processor).recordCollection("LocA", "HerbA", 100, "HashA"))
                .to.be.reverted;
        });
    });
});
