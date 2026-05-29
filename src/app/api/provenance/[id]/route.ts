import { NextResponse } from "next/server";
import { getContract, getProvider } from "@/lib/web3";

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params; // Await the params promise in Next.js 15+
        console.log(`Fetching provenance for Batch ID: ${id}`);
        const provider = getProvider();
        const contract = getContract(provider);

        // Fetch batch details
        const batch = await contract.getBatchDetails(id);
        // Serialize BigInts
        const batchData = {
            id: batch.id.toString(),
            parentCollectionIds: batch.parentCollectionIds.map((pid: { toString(): string }) => pid.toString()),
            currentStatus: batch.currentStatus,
            currentHandler: batch.currentHandler,
            isFinalized: batch.isFinalized
        };

        // Fetch parent collection details
        const collectionsData = [];
        for (const pid of batch.parentCollectionIds) {
            try {
                const collection = await contract.collections(pid);
                collectionsData.push({
                    id: collection.id.toString(),
                    collector: collection.collector,
                    locationData: collection.locationData,
                    timestamp: collection.timestamp.toString(),
                    species: collection.species,
                    quantity: collection.quantity.toString(),
                    ipfsHash: collection.ipfsHash
                });
            } catch (err) {
                console.error(`Error fetching collection ${pid.toString()}:`, err);
            }
        }

        // Fetch history
        const history = await contract.getProcessingHistory(id);
        const historyData = history.map((h: { batchId: { toString(): string }; processor: string; processType: string; timestamp: { toString(): string }; ipfsHash: string }) => ({
            batchId: h.batchId.toString(),
            processor: h.processor,
            processType: h.processType,
            timestamp: h.timestamp.toString(),
            ipfsHash: h.ipfsHash
        }));

        // Fetch quality tests
        const tests = await contract.getQualityTests(id);
        const testsData = tests.map((t: { batchId: { toString(): string }; lab: string; testType: string; passed: boolean; resultData: string; timestamp: { toString(): string } }) => ({
            batchId: t.batchId.toString(),
            lab: t.lab,
            testType: t.testType,
            passed: t.passed,
            resultData: t.resultData,
            timestamp: t.timestamp.toString()
        }));

        return NextResponse.json({
            batch: batchData,
            collections: collectionsData,
            history: historyData,
            tests: testsData
        }, { status: 200 });
    } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error("Error fetching provenance:", error);
        return NextResponse.json({ error: errorMessage }, { status: 500 });
    }
}
