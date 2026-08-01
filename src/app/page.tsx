"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { QrCode, Search, Leaf, ShieldCheck, MapPin } from "lucide-react";

export default function Home() {
    const [batchId, setBatchId] = useState("");
    const router = useRouter();

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (batchId) {
            router.push(`/provenance/${batchId}`);
        }
    };

    return (
        <div className="min-h-screen bg-stone-50 text-stone-900 font-sans">
            {/* Hero Section */}
            <header className="relative bg-linear-to-r from-emerald-800 to-emerald-900 text-white overflow-hidden">
                <div className="absolute inset-0 bg-black/20 bg-[url('https://images.unsplash.com/photo-1540420773420-3366772f4999?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center" />
                <div className="container mx-auto px-6 py-20 relative z-10">
                    <div className="max-w-3xl mx-auto text-center">
                        <h1 className="text-5xl font-bold mb-6 tracking-tight">
                            Ayurvedic Traceability System
                        </h1>
                        <p className="text-xl text-emerald-100 mb-10">
                            Verify the authenticity, origin, and journey of your herbal products using Blockchain technology.
                            From farm to formulation, every step is immutable and transparent.
                        </p>

                        {/* Search/Scan Box */}
                        <div className="bg-white p-2 rounded-xl shadow-2xl max-w-lg mx-auto flex items-center">
                            <QrCode className="w-8 h-8 text-emerald-600 ml-3" />
                            <form onSubmit={handleSearch} className="flex-1 flex items-center">
                                <input
                                    type="text"
                                    placeholder="Enter Batch ID (e.g., 0)"
                                    className="w-full px-4 py-3 text-lg text-stone-800 outline-none placeholder:text-stone-400"
                                    value={batchId}
                                    onChange={(e) => setBatchId(e.target.value)}
                                    suppressHydrationWarning
                                />
                                <button
                                    type="submit"
                                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
                                    suppressHydrationWarning
                                >
                                    <Search className="w-5 h-5" />
                                    Verify
                                </button>
                            </form>
                        </div>
                        <p className="mt-4 text-sm text-emerald-200">
                            Tip: Try searching for Batch ID &quot;0&quot; after running seed data.
                        </p>
                    </div>
                </div>
            </header>

            {/* Features */}
            <section className="py-20 px-6">
                <div className="container mx-auto">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-emerald-900 mb-4">Why Traceability Matters?</h2>
                        <div className="h-1 w-20 bg-emerald-500 mx-auto rounded-full" />
                    </div>

                    <div className="grid md:grid-cols-3 gap-12">
                        <FeatureCard
                            icon={<Leaf className="w-12 h-12 text-emerald-500" />}
                            title="Sustainable Sourcing"
                            description="Ensure herbs are harvested ethically, respecting seasonal restrictions and conservation limits."
                        />
                        <FeatureCard
                            icon={<MapPin className="w-12 h-12 text-emerald-500" />}
                            title="Geo-Tagged Origin"
                            description="Pinpoint the exact location of harvest with GPS coordinates recorded at the source."
                        />
                        <FeatureCard
                            icon={<ShieldCheck className="w-12 h-12 text-emerald-500" />}
                            title="Quality Assurance"
                            description="Immutable lab records for moisture, pesticides, and DNA testing to guarantee safety."
                        />
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-stone-900 text-stone-400 py-8 text-center">
                <p>&copy; 2024 Ayurvedic Herb Traceability System | Ministry of Ayush PoC</p>
            </footer>
        </div>
    );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
    return (
        <div className="bg-white p-8 rounded-2xl shadow-lg border border-stone-100 hover:shadow-xl transition-shadow text-center">
            <div className="mb-6 flex justify-center">{icon}</div>
            <h3 className="text-xl font-bold text-stone-800 mb-3">{title}</h3>
            <p className="text-stone-600 leading-relaxed">{description}</p>
        </div>
    );
}
