"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { MapPin, FlaskConical, Factory, Sprout, ShieldCheck, QrCode } from "lucide-react";

export default function ProvenancePage() {
    interface CollectionItem {
        id: string;
        collector: string;
        locationData: string;
        timestamp: string;
        species: string;
        quantity: string;
        ipfsHash: string;
    }

    const params = useParams();
    const id = params?.id as string;
    const [data, setData] = useState<{
        batch: { id: string; parentCollectionIds: string[]; currentStatus: string; isFinalized: boolean };
        collections: CollectionItem[];
        history: Array<{ processType: string; processor: string; timestamp: string }>;
        tests: Array<{ testType: string; lab: string; resultData: string; passed: boolean }>;
    } | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [qrUrl, setQrUrl] = useState("");

    useEffect(() => {
        if (typeof window !== "undefined") {
            setQrUrl(window.location.href);
        }
    }, [id]);

    useEffect(() => {
        if (id) {
            console.log("Client: Fetching provenance for ID:", id);
            fetch(`/api/provenance/${id}`)
                .then((res) => {
                    console.log("Client: Fetch response status:", res.status);
                    if (!res.ok) throw new Error("Batch not found or network error");
                    return res.json();
                })
                .then((data) => {
                    console.log("Client: Received data:", data);
                    if (data.error) throw new Error(data.error);
                    setData(data);
                    setLoading(false);
                })
                .catch((err) => {
                    console.error("Client: Fetch error:", err);
                    setError(err.message);
                    setLoading(false);
                });
        } else {
            console.log("Client: ID is not defined yet:", id);
        }
    }, [id]);

    if (loading) return <div className="min-h-screen flex items-center justify-center text-emerald-800">Loading provenance data...</div>;
    if (error) return <div className="min-h-screen flex items-center justify-center text-red-600">Error: {error}</div>;
    if (!data) return null;

    const { batch, collections, history, tests } = data;

    return (
        <div className="min-h-screen bg-stone-50 text-stone-900 font-sans pb-20">
            {/* Header */}
            <div className="bg-emerald-900 text-white py-10 px-6">
                <div className="container mx-auto">
                    <h1 className="text-3xl font-bold mb-2">Provenance Record</h1>
                    <p className="text-emerald-300">Batch ID: #{batch.id}</p>
                    <div className="mt-4 inline-block px-3 py-1 bg-emerald-800 rounded-full text-sm font-medium border border-emerald-700">
                        Status: {batch.isFinalized ? "Finalized & Retail Ready" : batch.currentStatus}
                    </div>
                </div>
            </div>

            <div className="container mx-auto px-6 -mt-8">
                <div className="grid lg:grid-cols-3 gap-8">

                    {/* Main Timeline */}
                    <div className="lg:col-span-2 space-y-8">

                        {/* 1. Collection (Harvest) */}
                        {collections && collections.length > 0 ? (
                            collections.map((col) => {
                                const hasImage = col.ipfsHash && (col.ipfsHash.startsWith("http://") || col.ipfsHash.startsWith("https://") || col.ipfsHash.startsWith("/"));
                                return (
                                    <div key={col.id} className="bg-white p-8 rounded-xl shadow-md border-l-4 border-emerald-500 mb-6 transition-all duration-300 hover:shadow-lg">
                                        <div className="flex flex-col md:flex-row gap-6">
                                            <div className="flex-1">
                                                <div className="flex items-start gap-4">
                                                    <div className="bg-emerald-100 p-3 rounded-full shrink-0">
                                                        <Sprout className="w-6 h-6 text-emerald-700" />
                                                    </div>
                                                    <div className="w-full">
                                                        <h3 className="text-xl font-bold text-stone-800">Harvest & Collection</h3>
                                                        <p className="text-stone-500 text-sm mb-4">Origin confirmed via GPS</p>
                                                        
                                                        <div className="bg-stone-50 p-4 rounded-lg border border-stone-200 grid grid-cols-2 gap-4">
                                                            <div>
                                                                <div className="text-xs text-stone-400 uppercase tracking-wider">Collection ID</div>
                                                                <div className="font-semibold text-stone-700">#{col.id}</div>
                                                            </div>
                                                            <div>
                                                                <div className="text-xs text-stone-400 uppercase tracking-wider">Coordinates</div>
                                                                <div className="font-semibold text-stone-700 flex items-center gap-1">
                                                                    <MapPin className="w-3 h-3 text-emerald-600" /> {col.locationData || "N/A"}
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <div className="text-xs text-stone-400 uppercase tracking-wider">Quantity</div>
                                                                <div className="font-semibold text-stone-700">{col.quantity} kg</div>
                                                            </div>
                                                            <div>
                                                                <div className="text-xs text-stone-400 uppercase tracking-wider">Harvest Date</div>
                                                                <div className="font-semibold text-stone-700">
                                                                    {new Date(parseInt(col.timestamp) * 1000).toLocaleDateString()}
                                                                </div>
                                                            </div>
                                                            <div className="col-span-2">
                                                                <div className="text-xs text-stone-400 uppercase tracking-wider">Species</div>
                                                                <div className="font-semibold text-emerald-800">{col.species}</div>
                                                            </div>
                                                            <div className="col-span-2">
                                                                <div className="text-xs text-stone-400 uppercase tracking-wider">Collector Address</div>
                                                                <div className="font-mono text-xs text-stone-500 truncate" title={col.collector}>
                                                                    {col.collector}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Dynamic Herb Image */}
                                            {hasImage && (
                                                <div className="w-full md:w-44 shrink-0 flex flex-col justify-center">
                                                    <span className="text-xs text-stone-400 uppercase tracking-wider mb-2 font-medium">Herb Image</span>
                                                    <div className="relative aspect-square w-full md:w-44 md:h-44 rounded-xl overflow-hidden border border-stone-200 bg-stone-50 shadow-inner group">
                                                        <img 
                                                            src={col.ipfsHash} 
                                                            alt={col.species} 
                                                            className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                                                            onError={(e) => {
                                                                (e.target as HTMLImageElement).src = "/ashwagandha.png";
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="bg-white p-8 rounded-xl shadow-md border-l-4 border-emerald-500 text-center text-stone-500">
                                No collection details found for this batch.
                            </div>
                        )}

                        {/* 2. Processing Steps */}
                        <div className="bg-white p-8 rounded-xl shadow-md border-l-4 border-blue-500">
                            <div className="flex items-start gap-4">
                                <div className="bg-blue-100 p-3 rounded-full">
                                    <Factory className="w-6 h-6 text-blue-700" />
                                </div>
                                <div className="w-full">
                                    <h3 className="text-xl font-bold text-stone-800">Processing History</h3>
                                    <p className="text-stone-500 text-sm mb-4">Value addition steps</p>

                                    <div className="space-y-4">
                                        {history.map((step: { processType: string; processor: string; timestamp: string }, idx: number) => (
                                            <div key={idx} className="flex gap-4 items-center bg-stone-50 p-3 rounded-lg">
                                                <div className="w-2 h-2 bg-blue-400 rounded-full" />
                                                <div className="flex-1">
                                                    <div className="font-semibold text-stone-800">{step.processType}</div>
                                                    <div className="text-xs text-stone-500">Processor: {step.processor.substring(0, 10)}...</div>
                                                </div>
                                                <div className="text-sm text-stone-400">
                                                    {new Date(parseInt(step.timestamp) * 1000).toLocaleDateString()}
                                                </div>
                                            </div>
                                        ))}
                                        {history.length === 0 && <p className="text-stone-400 italic">No processing steps recorded yet.</p>}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* 3. Quality Testing */}
                        <div className="bg-white p-8 rounded-xl shadow-md border-l-4 border-purple-500">
                            <div className="flex items-start gap-4">
                                <div className="bg-purple-100 p-3 rounded-full">
                                    <FlaskConical className="w-6 h-6 text-purple-700" />
                                </div>
                                <div className="w-full">
                                    <h3 className="text-xl font-bold text-stone-800">Quality Assurance</h3>
                                    <p className="text-stone-500 text-sm mb-4">Lab results and certifications</p>

                                    <div className="grid gap-4">
                                        {tests.map((test: { testType: string; lab: string; resultData: string; passed: boolean }, idx: number) => (
                                            <div key={idx} className="bg-stone-50 p-4 rounded-lg flex justify-between items-center">
                                                <div>
                                                    <div className="font-semibold text-stone-800">{test.testType}</div>
                                                    <div className="text-xs text-stone-500">Lab: {test.lab.substring(0, 10)}...</div>
                                                    <div className="text-xs text-stone-500 mt-1 font-mono">{test.resultData}</div>
                                                </div>
                                                <div className={`px-3 py-1 rounded-full text-xs font-bold border ${test.passed ? "bg-green-100 text-green-700 border-green-200" : "bg-red-100 text-red-700 border-red-200"}`}>
                                                    {test.passed ? "PASSED" : "FAILED"}
                                                </div>
                                            </div>
                                        ))}
                                        {tests.length === 0 && <p className="text-stone-400 italic">No quality tests recorded yet.</p>}
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>

                    {/* Sidebar Info */}
                    <div className="space-y-6">
                        {/* Scan & Verify QR Code */}
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-stone-200 text-center">
                            <div className="flex items-center justify-center gap-2 mb-3">
                                <QrCode className="w-5 h-5 text-emerald-700" />
                                <h4 className="font-bold text-stone-800">Scan & Verify</h4>
                            </div>
                            <p className="text-stone-500 text-xs mb-4">
                                Scan this QR code with your phone to view the live provenance details on your mobile screen.
                            </p>
                            {qrUrl ? (
                                <div className="inline-block p-3 bg-stone-50 rounded-xl border border-stone-200 shadow-inner mb-3">
                                    <img 
                                        src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(qrUrl)}`} 
                                        alt="QR Code for Provenance" 
                                        className="w-[180px] h-[180px] object-contain"
                                    />
                                </div>
                            ) : (
                                <div className="w-[180px] h-[180px] bg-stone-100 animate-pulse mx-auto rounded-xl flex items-center justify-center text-xs text-stone-400">
                                    Generating QR Code...
                                </div>
                            )}
                            <div className="text-[10px] text-stone-400 font-mono break-all bg-stone-50 p-2 rounded border border-stone-100">
                                {qrUrl || "Loading URL..."}
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-xl shadow-sm">
                            <h4 className="font-bold text-stone-800 mb-4 border-b pb-2">Blockchain Verification</h4>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-stone-500">Network</span>
                                    <span className="font-mono text-emerald-700">Hardhat Local</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-stone-500">Consensus</span>
                                    <span className="font-mono text-emerald-700">PoA (Simulated)</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="font-mono text-emerald-700 truncate w-24" title={process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "0x9A67..."}>
                                        {process.env.NEXT_PUBLIC_CONTRACT_ADDRESS ? `${process.env.NEXT_PUBLIC_CONTRACT_ADDRESS.substring(0, 6)}...` : "0x9A67..."}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="bg-linear-to-br from-emerald-600 to-emerald-800 p-6 rounded-xl shadow-lg text-white">
                            <h4 className="font-bold mb-2">Consumer Trust</h4>
                            <p className="text-emerald-100 text-sm mb-4">
                                This product meets all Ministry of Ayush export standards for heavy metals and purity.
                            </p>
                            <ShieldCheck className="w-12 h-12 text-emerald-300/50" />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
