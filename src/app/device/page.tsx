"use client";

import { useState, useEffect } from "react";
import { Wifi, Battery, Thermometer, Droplets, MapPin, RefreshCw, Send } from "lucide-react";

export default function DevicePage() {
    // Device State
    const [deviceId] = useState("IOT-SENSOR-2024-X9");
    const [batteryLevel, setBatteryLevel] = useState(85);
    const [isOnline] = useState(true);

    // Sensor Data
    const [gps, setGps] = useState({ lat: 28.6139, lng: 77.2090 });
    const [temp, setTemp] = useState(24.5);
    const [humidity, setHumidity] = useState(45);

    // Transmission State
    const [isSyncing, setIsSyncing] = useState(false);
    const [lastSync, setLastSync] = useState<string | null>(null);
    const [statusLog, setStatusLog] = useState<string[]>([]);

    // Simulate Sensor Changes
    useEffect(() => {
        const interval = setInterval(() => {
            // Random walk GPS
            setGps(prev => ({
                lat: prev.lat + (Math.random() - 0.5) * 0.001,
                lng: prev.lng + (Math.random() - 0.5) * 0.001
            }));
            // Random fluctuate environment
            setTemp(prev => Number((prev + (Math.random() - 0.5) * 0.5).toFixed(1)));
            setHumidity(prev => Math.min(100, Math.max(0, Math.floor(prev + (Math.random() - 0.5) * 2))));
            // Drain battery slowly
            setBatteryLevel(prev => Math.max(0, prev - 0.01));
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    const handleSync = async () => {
        if (!isOnline) return;
        setIsSyncing(true);
        addLog("Initiating secure handshake...");

        try {
            // Prepare payload
            const locationString = `${gps.lat.toFixed(6)}, ${gps.lng.toFixed(6)}`;
            const payload = {
                deviceId,
                temp: `${temp}°C`,
                humidity: `${humidity}%`,
                timestamp: Date.now()
            };

            // In a real IoT device, this would sign with a secure element key
            // Here we use the demo farmer key from our dashboard/browser env
            const response = await fetch("/api/record-collection", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    locationData: locationString,
                    species: "Ashwagandha (Auto-Harvest)", // Simulated trigger
                    quantity: 50 + Math.floor(Math.random() * 50), // Random quantity
                    ipfsHash: `ipfs://mock-sensor-data-${Date.now()}`,
                    privateKey: "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80" // Demo Farmer Key
                })
            });

            const data = await response.json();

            if (data.error) throw new Error(data.error);

            addLog(`Data transmitted. Block Hash: ${data.transactionHash.substring(0, 10)}...`);
            setLastSync(new Date().toLocaleTimeString());
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : String(err);
            addLog(`Transmission Failed: ${errorMessage}`);
        } finally {
            setIsSyncing(false);
        }
    };

    const addLog = (msg: string) => {
        setStatusLog(prev => [msg, ...prev].slice(0, 5));
    };

    return (
        <div className="min-h-screen bg-zinc-900 text-zinc-100 font-mono p-4 flex flex-col items-center justify-center">
            {/* Device Casing */}
            <div className="w-full max-w-sm bg-black border-4 border-zinc-700 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
                {/* Screen Glare Overlay */}
                <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none" />

                {/* Status Bar */}
                <div className="flex justify-between items-center mb-8 text-xs text-zinc-400">
                    <div className="flex items-center gap-2">
                        <Wifi className={`w-4 h-4 ${isOnline ? "text-green-500" : "text-zinc-600"}`} />
                        <span>{isOnline ? "CONNECTED" : "OFFLINE"}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <span>{Math.floor(batteryLevel)}%</span>
                        <Battery className={`w-4 h-4 ${batteryLevel < 20 ? "text-red-500" : "text-green-500"}`} />
                    </div>
                </div>

                {/* Main Readings */}
                <div className="space-y-6 mb-8">
                    {/* GPS */}
                    <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800">
                        <div className="flex items-center gap-2 mb-2 text-zinc-500 text-xs uppercase tracking-wider">
                            <MapPin className="w-4 h-4" /> GPS Module
                        </div>
                        <div className="text-xl font-bold text-emerald-400 tracking-tighter">
                            {gps.lat.toFixed(6)} N
                        </div>
                        <div className="text-xl font-bold text-emerald-400 tracking-tighter">
                            {gps.lng.toFixed(6)} E
                        </div>
                    </div>

                    {/* Environment */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800">
                            <div className="flex items-center gap-2 mb-2 text-zinc-500 text-xs uppercase">
                                <Thermometer className="w-4 h-4" /> Temp
                            </div>
                            <div className="text-2xl font-bold">{temp}°C</div>
                        </div>
                        <div className="bg-zinc-900 p-4 rounded-xl border border-zinc-800">
                            <div className="flex items-center gap-2 mb-2 text-zinc-500 text-xs uppercase">
                                <Droplets className="w-4 h-4" /> Humidity
                            </div>
                            <div className="text-2xl font-bold">{humidity}%</div>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <button
                    onClick={handleSync}
                    disabled={isSyncing}
                    className={`w-full py-4 rounded-xl font-bold text-black flex items-center justify-center gap-2 transition-all active:scale-95 ${isSyncing ? "bg-emerald-800 text-emerald-300" : "bg-emerald-500 hover:bg-emerald-400"
                        }`}
                >
                    {isSyncing ? (
                        <>
                            <RefreshCw className="w-5 h-5 animate-spin" /> Syncing...
                        </>
                    ) : (
                        <>
                            <Send className="w-5 h-5" /> Push to Blockchain
                        </>
                    )}
                </button>

                {/* Logs */}
                <div className="mt-6 font-mono text-xs space-y-2">
                    <div className="text-zinc-500 uppercase">Device Logs</div>
                    {statusLog.map((log, i) => (
                        <div key={i} className="text-zinc-400 truncate">
                            &gt; {log}
                        </div>
                    ))}
                    {lastSync && <div className="text-green-500">&gt; Last Sync: {lastSync}</div>}
                </div>
            </div>

            <p className="mt-8 text-zinc-600 text-sm">Ayush Traceability IoT Simulator v1.0</p>
        </div>
    );
}
