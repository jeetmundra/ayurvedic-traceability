import { ethers } from "ethers";
import TraceabilityABI from "@/utils/abi.json";

// Using local hardhat node by default
const RPC_URL = process.env.NEXT_PUBLIC_RPC_URL || "http://127.0.0.1:8545";
// Contract address from deployment (update this after deployment)
const CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || "0x5FbDB2315678afecb367f032d93F642f64180aa3";

export const getProvider = () => {
    return new ethers.JsonRpcProvider(RPC_URL);
};

export const getContract = (providerOrSigner: ethers.Provider | ethers.Signer) => {
    return new ethers.Contract(CONTRACT_ADDRESS, TraceabilityABI.abi, providerOrSigner);
};

export const getSigner = async (privateKey?: string) => {
    const provider = getProvider();
    if (privateKey) {
        return new ethers.Wallet(privateKey, provider);
    }
    // For browser/metamask
    /*
    if (typeof window !== "undefined" && (window as any).ethereum) {
        const browserProvider = new ethers.BrowserProvider((window as any).ethereum);
        return browserProvider.getSigner();
    }
    */
    // Fallback or server-side signer for demo (e.g. using one of hardhat accounts)
    // In production, manage keys securely.
    // Here we might return a random wallet if no key provided, or throw.
    throw new Error("Private key required for server-side signing");
};
