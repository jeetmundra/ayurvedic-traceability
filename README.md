# Blockchain-Based Ayurvedic Herb Traceability System

A secure, decentralized Proof of Concept (PoC) designed for the **Ministry of Ayush** to ensure herb provenance, purity, and supply chain integrity. This system leverages Ethereum smart contracts to create an immutable, cryptographic ledger of the herb's journey from cultivation to retail.

---

## 🌟 Features
- **Multi-Role Governance**: Assign administrative permissions to Farmers, Processors, Quality Labs, and Manufacturers using OpenZeppelin's `AccessControl`.
- **Farmer Harvest Logging**: Farmers record geo-tagged harvest events, botanical names, quantities, and reference photographs.
- **Processor Batching**: Processors group raw collections into unified batches, log processing steps (drying, extraction, grinding), and maintain parent-child relationships.
- **Lab Quality Gates**: Accredited laboratories submit safety and quality assay reports (Moisture, Heavy Metals, Pesticides, DNA Barcoding) with passed/failed outcomes that act as automated quality checkpoints.
- **Manufacturer Finalization**: Manufacturers seal and freeze the batch history to prevent further modifications.
- **Next.js Provenance Portal**: Consumers and regulators scan a retail QR code or search by batch ID to render an interactive step-by-step history of the batch.

---

## 🛠️ Technology Stack
- **Frontend & Backend**: Next.js v16.1.6 (App Router), React v19.2.3, Tailwind CSS v4, Lucide React
- **Smart Contracts**: Solidity v0.8.24, OpenZeppelin Contracts v5.4.0
- **EVM Development Environment**: Hardhat v2.22.0, Ethers.js v6.16.0
- **Language**: TypeScript

---

## 📐 System Architecture & Workflow

```mermaid
graph TD
    subgraph Frontend [Next.js App Client]
        A[Tailwind CSS UI] --> B[Ethers.js v6]
    end
    subgraph Middleware [API Routes]
        C[Next.js Server Actions]
    end
    subgraph Blockchain [Ethereum Node / Emulation]
        D[Hardhat EVM Local Network] --> E[AyurvedicHerbTraceability.sol]
    end
    B --> C
    C --> D
```

### Supply Chain Data Flow

1. **Farmer** registers the raw collection with GPS coordinates and harvest details.
2. **Processor** groups multiple collection IDs into a compiled batch and updates processing history.
3. **Lab** performs quality tests. If tests pass, the batch can proceed.
4. **Manufacturer** finalizes the batch, generating a tamper-proof provenance timeline.
5. **Consumer** scans the packaging QR code to query the blockchain ledger and verify the batch authenticity.

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js (v20.x or higher)
- npm or yarn

### 1. Clone & Install Root Dependencies
```bash
git clone https://github.com/jeetmundra/ayurvedic-traceability.git
cd ayurvedic-traceability
npm install
```

### 2. Configure Local EVM Node (Hardhat)
Navigate to the `blockchain` directory, install dependencies, and start the local node:
```bash
cd blockchain
npm install
npx hardhat node
```

### 3. Deploy Smart Contracts & Seed Sample Data
Open a new terminal window inside the `blockchain` directory and run the seed script:
```bash
npx hardhat run scripts/seed.ts --network localhost
```
*Note the deployed contract address output in the terminal console.*

### 4. Set Environment Variables
Create a `.env.local` file in the root of the project:
```ini
NEXT_PUBLIC_RPC_URL=http://127.0.0.1:8545
NEXT_PUBLIC_CONTRACT_ADDRESS=<YOUR_DEPLOYED_CONTRACT_ADDRESS>
```

### 5. Launch the Web Application
In the root directory, start the Next.js development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the provenance dashboard.

---

## 🧪 Smart Contract Unit Testing
Run the comprehensive suite of smart contract test scenarios using Hardhat:
```bash
cd blockchain
npx hardhat test
```

---

## 🔒 Security & Verification
- **Role Validation**: Access is restricted strictly using OpenZeppelin `AccessControl`.
- **State Lock**: Finalizing a batch permanently locks all attributes, preventing retrofitted processing details.
- **Hash Integrity**: Off-chain images and documentation are linked using cryptographic hashes to ensure data matches the source.
