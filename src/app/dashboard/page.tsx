"use client";

import { useState } from "react";
import { getContract, getSigner } from "@/lib/web3";

// Default Hardhat Accounts (DO NOT USE IN PRODUCTION)
const DEMO_ACCOUNTS = {
    FARMER: "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80", // Account 0 (Admin/Farmer usually)
    PROCESSOR: "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d", // Account 1
    LAB: "0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a", // Account 2
    MANUFACTURER: "0x7c852118294e51e653712a81e05800f419141751be58f605c371e15141b007a6" // Account 3
};

const HERB_PRESETS = [
    {
        name: "Ashwagandha",
        scientificName: "Ashwagandha (Withania somnifera)",
        image: "/ashwagandha.png"
    },
    {
        name: "Tulsi",
        scientificName: "Tulsi (Ocimum tenuiflorum)",
        image: "/tulsi.jpg"
    },
    {
        name: "Turmeric",
        scientificName: "Turmeric (Curcuma longa)",
        image: "/turmeric.jpg"
    },
    {
        name: "Neem",
        scientificName: "Neem (Azadirachta indica)",
        image: "/neem.png"
    }
];

export default function DashboardPage() {
    const [role, setRole] = useState("FARMER");
    const [privateKey, setPrivateKey] = useState(DEMO_ACCOUNTS.FARMER);
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState("");

    // Farmer State
    const [location, setLocation] = useState("28.6139, 77.2090");
    const [species, setSpecies] = useState("Ashwagandha (Withania somnifera)");
    const [quantity, setQuantity] = useState("100");
    const [ipfs, setIpfs] = useState("/ashwagandha.png");

    // Processor State
    const [batchId, setBatchId] = useState("");
    const [processType, setProcessType] = useState("Drying");
    const [collectionIds, setCollectionIds] = useState("1");

    // Lab State
    const [testType, setTestType] = useState("Moisture Content");
    const [passed, setPassed] = useState(true);
    const [resultData, setResultData] = useState("{}");

    const handleRoleChange = (newRole: string) => {
        setRole(newRole);
        setStatus(""); // Clear status on role switch
        switch (newRole) {
            case "FARMER": setPrivateKey(DEMO_ACCOUNTS.FARMER); break;
            case "PROCESSOR": setPrivateKey(DEMO_ACCOUNTS.PROCESSOR); break;
            case "LAB": setPrivateKey(DEMO_ACCOUNTS.LAB); break;
            case "MANUFACTURER": setPrivateKey(DEMO_ACCOUNTS.MANUFACTURER); break;
        }
    };

    const submitCollection = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setStatus("Submitting to blockchain...");
        try {
            const response = await fetch("/api/record-collection", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    locationData: location,
                    species,
                    quantity: parseInt(quantity),
                    ipfsHash: ipfs,
                    privateKey // In real app, use wallet, don't send PK
                })
            });
            const data = await response.json();
            if (data.error) throw new Error(data.error);
            setStatus(`Success! Tx: ${data.transactionHash}`);
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            setStatus("Error: " + errorMessage);
        }
        setLoading(false);
    };

    const submitProcessing = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setStatus("Processing...");
        try {
            const signer = await getSigner(privateKey);
            const contract = getContract(signer);
            // If creating batch
            if (processType === "CREATE_BATCH") {
                const ids = collectionIds.split(",").map(id => parseInt(id.trim())).filter(id => !isNaN(id));
                if (ids.length === 0) throw new Error("Please enter at least one valid Collection ID");
                const tx = await contract.createBatch(ids);
                await tx.wait();
                const nextId = await contract.nextBatchId();
                const createdId = Number(nextId) - 1;
                setStatus(`Batch Created! New Batch ID: ${createdId}`);
                setBatchId(createdId.toString());
            } else {
                const tx = await contract.addProcessingStep(batchId, processType, ipfs);
                await tx.wait();
                setStatus("Processing Step Added!");
            }
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            setStatus("Error: " + errorMessage);
        }
        setLoading(false);
    };

    const submitLabTest = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setStatus("Submitting Test Results...");
        try {
            const signer = await getSigner(privateKey);
            const contract = getContract(signer);

            const tx = await contract.addQualityTest(batchId, testType, passed, resultData);
            await tx.wait();
            setStatus("Quality Test Recorded!");
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            setStatus("Error: " + errorMessage);
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-stone-100 p-8 font-sans text-stone-900">
            <h1 className="text-3xl font-bold mb-8 text-stone-800">Stakeholder Dashboard</h1>

            <div className="bg-white p-6 rounded-xl shadow-md mb-8">
                <label className="block text-sm font-bold mb-2">Select Role Simulation</label>
                <div className="flex flex-wrap gap-4 mb-4">
                    {["FARMER", "PROCESSOR", "LAB", "MANUFACTURER"].map(r => (
                        <button
                            key={r}
                            onClick={() => handleRoleChange(r)}
                            className={`px-4 py-2 rounded-lg font-bold flex-1 md:flex-none ${role === r ? "bg-emerald-600 text-white" : "bg-stone-200"}`}
                            suppressHydrationWarning
                        >
                            {r}
                        </button>
                    ))}
                </div>
                <div className="text-xs font-mono bg-stone-100 p-2 rounded break-all">
                    Signing with: {privateKey}
                </div>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-md border-t-8 border-emerald-600">
                <h2 className="text-xl font-bold mb-6">{role} Actions</h2>

                {role === "FARMER" && (
                    <form onSubmit={submitCollection} className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium mb-1 text-stone-700">GPS Location</label>
                                <input value={location} onChange={e => setLocation(e.target.value)} className="w-full border border-stone-300 p-2.5 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" suppressHydrationWarning />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1 text-stone-700">Quantity (kg)</label>
                                <input value={quantity} onChange={e => setQuantity(e.target.value)} className="w-full border border-stone-300 p-2.5 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" suppressHydrationWarning />
                            </div>
                        </div>

                        {/* Preset Selector */}
                        <div>
                            <label className="block text-sm font-semibold mb-2 text-stone-700">Herb Presets</label>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {HERB_PRESETS.map((preset) => {
                                    const isSelected = species === preset.scientificName && ipfs === preset.image;
                                    return (
                                        <button
                                            key={preset.name}
                                            type="button"
                                            onClick={() => {
                                                setSpecies(preset.scientificName);
                                                setIpfs(preset.image);
                                            }}
                                            className={`flex flex-col items-center p-3 rounded-xl border text-center transition-all ${
                                                isSelected 
                                                    ? "border-emerald-600 bg-emerald-50/40 ring-2 ring-emerald-500/20" 
                                                    : "border-stone-200 hover:border-stone-300 bg-stone-50"
                                            }`}
                                        >
                                            <div className="w-14 h-14 rounded-full overflow-hidden mb-2 bg-stone-200 border border-stone-200 shadow-inner">
                                                <img src={preset.image} alt={preset.name} className="w-full h-full object-cover" />
                                            </div>
                                            <span className="font-bold text-sm text-stone-800">{preset.name}</span>
                                            <span className="text-[10px] text-stone-500 truncate w-full">{preset.scientificName}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium mb-1 text-stone-700">Species Name</label>
                                <input value={species} onChange={e => setSpecies(e.target.value)} className="w-full border border-stone-300 p-2.5 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" suppressHydrationWarning />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1 text-stone-700">Herb Image URL / IPFS Hash</label>
                                <input value={ipfs} onChange={e => setIpfs(e.target.value)} className="w-full border border-stone-300 p-2.5 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-mono text-xs" suppressHydrationWarning />
                            </div>
                        </div>

                        {ipfs && (
                            <div className="bg-stone-50 p-4 rounded-xl border border-stone-100 flex items-center gap-4">
                                <div className="w-20 h-20 rounded-lg overflow-hidden border border-stone-200 bg-white shrink-0 shadow-inner">
                                    <img src={ipfs} alt="Herb Preview" className="w-full h-full object-cover" onError={(e) => {
                                        (e.target as HTMLImageElement).src = "/ashwagandha.png";
                                    }} />
                                </div>
                                <div>
                                    <div className="text-xs font-semibold text-stone-400 uppercase tracking-wider">Image Preview</div>
                                    <div className="text-sm font-bold text-stone-700">{species}</div>
                                    <div className="text-[10px] text-stone-400 font-mono truncate max-w-xs md:max-w-md">{ipfs}</div>
                                </div>
                            </div>
                        )}

                        <button disabled={loading} className="w-full md:w-auto bg-emerald-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-emerald-700 disabled:opacity-50 transition-colors shadow-md hover:shadow-lg" suppressHydrationWarning>
                            {loading ? "Recording..." : "Record Harvest"}
                        </button>
                    </form>
                )}

                {role === "PROCESSOR" && (
                    <form onSubmit={submitProcessing} className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium mb-1 text-stone-700">Action / Step</label>
                                <select 
                                    value={processType} 
                                    onChange={e => setProcessType(e.target.value)} 
                                    className="w-full border border-stone-300 p-2.5 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white font-medium text-stone-800"
                                >
                                    <option value="CREATE_BATCH">Create New Batch (from Collections)</option>
                                    <option value="Drying">Drying</option>
                                    <option value="Grinding">Grinding</option>
                                    <option value="Extraction">Extraction</option>
                                </select>
                            </div>

                            {processType === "CREATE_BATCH" ? (
                                <div>
                                    <label className="block text-sm font-medium mb-1 text-stone-700">Collection IDs (comma-separated)</label>
                                    <input 
                                        value={collectionIds} 
                                        onChange={e => setCollectionIds(e.target.value)} 
                                        className="w-full border border-stone-300 p-2.5 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-mono text-sm" 
                                        placeholder="0, 1" 
                                        suppressHydrationWarning
                                    />
                                </div>
                            ) : (
                                <div>
                                    <label className="block text-sm font-medium mb-1 text-stone-700">Batch ID</label>
                                    <input 
                                        value={batchId} 
                                        onChange={e => setBatchId(e.target.value)} 
                                        className="w-full border border-stone-300 p-2.5 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none" 
                                        placeholder="0" 
                                        suppressHydrationWarning
                                    />
                                </div>
                            )}
                        </div>

                        <button disabled={loading} className="w-full md:w-auto bg-blue-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-md hover:shadow-lg" suppressHydrationWarning>
                            {loading ? "Processing..." : processType === "CREATE_BATCH" ? "Create Batch" : "Submit Processing Step"}
                        </button>
                    </form>
                )}

                {role === "LAB" && (
                    <form onSubmit={submitLabTest} className="space-y-6">
                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium mb-1 text-stone-700">Batch ID</label>
                                <input value={batchId} onChange={e => setBatchId(e.target.value)} className="w-full border border-stone-300 p-2.5 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-mono text-sm" placeholder="0" suppressHydrationWarning />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1 text-stone-700">Test Type</label>
                                <select value={testType} onChange={e => setTestType(e.target.value)} className="w-full border border-stone-300 p-2.5 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none bg-white font-medium text-stone-800">
                                    <option value="Moisture Content">Moisture Content</option>
                                    <option value="Heavy Metals">Heavy Metals</option>
                                    <option value="Pesticides">Pesticides</option>
                                    <option value="DNA Barcoding">DNA Barcoding</option>
                                </select>
                            </div>
                        </div>
                        <div className="flex items-center gap-6 bg-stone-50 p-4 rounded-xl border border-stone-100">
                            <span className="text-sm font-semibold text-stone-700">Result Status:</span>
                            <label className="flex items-center gap-2 cursor-pointer font-medium text-stone-800">
                                <input type="radio" checked={passed} onChange={() => setPassed(true)} className="w-4 h-4 text-emerald-600 focus:ring-emerald-500" suppressHydrationWarning /> Passed
                            </label>
                            <label className="flex items-center gap-2 cursor-pointer font-medium text-stone-800">
                                <input type="radio" checked={!passed} onChange={() => setPassed(false)} className="w-4 h-4 text-emerald-600 focus:ring-emerald-500" suppressHydrationWarning /> Failed
                            </label>
                        </div>
                        <button disabled={loading} className="w-full md:w-auto bg-purple-600 text-white px-8 py-3 rounded-lg font-bold hover:bg-purple-700 disabled:opacity-50 transition-colors shadow-md hover:shadow-lg" suppressHydrationWarning>
                            {loading ? "Submitting..." : "Submit Test Results"}
                        </button>
                    </form>
                )}

                {role === "MANUFACTURER" && (
                    <form onSubmit={async (e) => {
                        e.preventDefault();
                        setLoading(true);
                        setStatus("Finalizing Batch...");
                        try {
                            const signer = await getSigner(privateKey);
                            const contract = getContract(signer);
                            const tx = await contract.finalizeBatch(batchId);
                            await tx.wait();
                            setStatus("Batch Finalized & Ready for Retail!");
                        } catch (err: unknown) {
                            const errorMessage = err instanceof Error ? err.message : String(err);
                            setStatus("Error: " + errorMessage);
                        }
                        setLoading(false);
                    }} className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium mb-1 text-stone-700">Batch ID to Finalize</label>
                            <input value={batchId} onChange={e => setBatchId(e.target.value)} className="w-full border border-stone-300 p-2.5 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none font-mono text-sm" placeholder="0" suppressHydrationWarning />
                        </div>
                        <button disabled={loading} className="w-full md:w-auto bg-emerald-800 text-white px-8 py-3 rounded-lg font-bold hover:bg-emerald-950 disabled:opacity-50 transition-colors shadow-md hover:shadow-lg" suppressHydrationWarning>
                            {loading ? "Finalizing..." : "Finalize Batch"}
                        </button>
                    </form>
                )}

                {status && (
                    <div className="mt-6 p-4 bg-stone-50 text-stone-800 rounded border border-stone-200">
                        {status}
                    </div>
                )}
            </div>
        </div>
    );
}
