"use client";

import { useState, useEffect } from "react";
import { getProvider, getContract } from "@/lib/web3";
import { Activity, Package, Sprout, Users, Database } from "lucide-react";

export default function AdminPage() {
    const [stats, setStats] = useState({
        totalCollections: 0,
        totalBatches: 0,
        networkHealth: "Healthy",
        lastBlock: 0
    });
    interface BatchDetail {
        id: { toString(): string };
        parentCollectionIds: Array<{ toString(): string }>;
        currentStatus: string;
        currentHandler: string;
        isFinalized: boolean;
    }
    const [recentBatches, setRecentBatches] = useState<BatchDetail[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const provider = getProvider();
                const contract = getContract(provider);

                // Fetch counts
                const collections = await contract.nextCollectionId();
                const batches = await contract.nextBatchId();
                const blockNumber = await provider.getBlockNumber();

                setStats({
                    totalCollections: Number(collections),
                    totalBatches: Number(batches),
                    networkHealth: "Operational",
                    lastBlock: blockNumber
                });

                // Fetch recent batches (last 5)
                const batchPromises = [];
                const totalB = Number(batches);
                for (let i = Math.max(0, totalB - 5); i < totalB; i++) {
                    batchPromises.push(contract.getBatchDetails(i));
                }
                const results = await Promise.all(batchPromises);
                setRecentBatches(results.reverse()); // Show newest first

            } catch (error) {
                console.error("Failed to fetch admin data:", error);
                setStats(prev => ({ ...prev, networkHealth: "Degraded Connection" }));
            } finally {
                setLoading(false);
            }
        };

        fetchData();
        const interval = setInterval(fetchData, 5000); // Poll every 5s
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="min-h-screen bg-stone-100 font-sans p-8">
            <h1 className="text-3xl font-bold text-stone-800 mb-8 flex items-center gap-3">
                <Database className="w-8 h-8 text-indigo-600" />
                Network Admin Dashboard
            </h1>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                <StatCard
                    icon={<Sprout className="w-8 h-8 text-emerald-500" />}
                    label="Total Harvests"
                    value={stats.totalCollections.toString()}
                    sub="Immutable Records"
                />
                <StatCard
                    icon={<Package className="w-8 h-8 text-blue-500" />}
                    label="Batches Processed"
                    value={stats.totalBatches.toString()}
                    sub="Production Cycles"
                />
                <StatCard
                    icon={<Users className="w-8 h-8 text-purple-500" />}
                    label="Active Nodes"
                    value="4"
                    sub="Farmer, Processor, Lab, Mfr"
                />
                <StatCard
                    icon={<Activity className="w-8 h-8 text-orange-500" />}
                    label="Network Status"
                    value={stats.networkHealth}
                    sub={`Block #${stats.lastBlock}`}
                />
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="bg-stone-50 px-6 py-4 border-b border-stone-200">
                    <h2 className="font-bold text-stone-700">Recent Batches</h2>
                </div>
                <div className="p-0">
                    {loading ? (
                        <div className="p-8 text-center text-stone-500">Loading blockchain data...</div>
                    ) : recentBatches.length === 0 ? (
                        <div className="p-8 text-center text-stone-500">No batches created yet.</div>
                    ) : (
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-stone-50 text-stone-500 text-sm uppercase tracking-wider">
                                    <th className="p-4 font-normal">Batch ID</th>
                                    <th className="p-4 font-normal">Status</th>
                                    <th className="p-4 font-normal">Handler</th>
                                    <th className="p-4 font-normal">Finalized</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-stone-100">
                                {recentBatches.map((batch: BatchDetail) => (
                                    <tr key={batch.id.toString()} className="hover:bg-stone-50 transition-colors">
                                        <td className="p-4 font-mono font-medium text-stone-900">#{batch.id.toString()}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 rounded-full text-xs font-bold ${batch.currentStatus === 'Finalized' ? 'bg-green-100 text-green-700' :
                                                    batch.currentStatus === 'Created' ? 'bg-blue-100 text-blue-700' :
                                                        'bg-amber-100 text-amber-700'
                                                }`}>
                                                {batch.currentStatus}
                                            </span>
                                        </td>
                                        <td className="p-4 font-mono text-xs text-stone-500">{batch.currentHandler.substring(0, 12)}...</td>
                                        <td className="p-4">
                                            {batch.isFinalized ? (
                                                <span className="text-green-500 font-bold">Yes</span>
                                            ) : (
                                                <span className="text-stone-400">In Progress</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}

function StatCard({ icon, label, value, sub }: { icon: React.ReactNode, label: string, value: string, sub: string }) {
    return (
        <div className="bg-white p-6 rounded-xl shadow-md border border-stone-100 flex items-start justify-between">
            <div>
                <p className="text-stone-500 font-medium text-sm mb-1">{label}</p>
                <h3 className="text-2xl font-bold text-stone-800 mb-1">{value}</h3>
                <p className="text-xs text-stone-400">{sub}</p>
            </div>
            <div className="p-3 bg-stone-50 rounded-lg">{icon}</div>
        </div>
    );
}
