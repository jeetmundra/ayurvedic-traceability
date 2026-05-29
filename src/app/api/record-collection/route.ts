import { NextResponse } from "next/server";
import { getContract, getSigner } from "@/lib/web3";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { locationData, species, quantity, ipfsHash, privateKey } = body;

        if (!privateKey) {
            return NextResponse.json({ error: "Private key required for signing" }, { status: 400 });
        }

        const signer = await getSigner(privateKey);
        const contract = getContract(signer);

        const tx = await contract.recordCollection(locationData, species, quantity, ipfsHash);
        const receipt = await tx.wait();

        // extract collection ID from events if needed
        // const event = receipt.logs... 

        return NextResponse.json({ success: true, transactionHash: receipt.hash }, { status: 200 });
    } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error("Error recording collection:", error);
        return NextResponse.json({ error: errorMessage }, { status: 500 });
    }
}
