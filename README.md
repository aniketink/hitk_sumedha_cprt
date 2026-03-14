# ArtChain — AI Copyright Verification Platform

> Upload artwork → AI detects originality → result stored on Ethereum blockchain → certificate issued → monetized via X402 Web3 payments.

**ArtChain** combines AI-powered originality analysis, permanent blockchain registration, and X402 payment protocol into a single seamless platform for protecting creative works.

---

## ✨ Features

| Feature                       | Description                                                                                 |
| ----------------------------- | ------------------------------------------------------------------------------------------- |
| 🤖 **AI Analysis**             | GPT-4o Vision scores artwork originality (0-100) with verdict and style influence detection |
| ⛓️ **Blockchain Registration** | SHA-256 hash + AI score permanently stored on Ethereum via Solidity smart contract          |
| 💰 **X402 Payments**           | Pay-per-verify using the HTTP payment protocol (0.001 ETH per analysis)                     |
| 📜 **Certificates**            | Printable, shareable certificates of originality with public verification URLs              |
| 📦 **Developer SDK**           | `facinet-sdk` npm package for third-party integration                                       |
| 🎨 **Luxury UI**               | Dark vault aesthetic with animated hexagonal backgrounds, gold accents                      |

---

## 🏗️ Architecture

```
artchain/
├── frontend/          React 18 + Vite (dark luxury UI)
├── backend/           Node.js + Express (API + AI + blockchain)
├── contracts/         Solidity 0.8.20 + Hardhat (on-chain registry)
└── sdk/               facinet-sdk (publishable npm package)
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js >= 18
- npm >= 9
- MetaMask (optional, for X402 payments)

### 1. Install Dependencies

```bash
# Smart contracts
cd contracts && npm install

# Backend
cd ../backend && npm install

# Frontend
cd ../frontend && npm install
```

### 2. Start Local Blockchain

```bash
cd contracts
npx hardhat node
```

### 3. Deploy Contract

In a new terminal:

```bash
cd contracts
npx hardhat run scripts/deploy.js --network localhost
```

### 4. Configure Environment

```bash
# Backend
cp backend/.env.example backend/.env
# The contract address is auto-written by the deploy script

# Frontend
cp frontend/.env.example frontend/.env
```

### 5. Start Backend

```bash
cd backend
npm run dev
```

### 6. Start Frontend

```bash
cd frontend
npm run dev
```

Visit **http://localhost:5173** — the app is ready!

---

## 🔐 Smart Contract

`CopyrightVerifier.sol` stores:

```solidity
struct Record {
    bytes32 fileHash;
    address owner;
    uint256 timestamp;
    string  title;
    string  description;
    uint8   originalityScore;   // 0-100 from AI
    string  aiVerdict;          // ORIGINAL | DERIVATIVE | SUSPICIOUS
    uint256 certCount;
    bool    certified;          // auto-certified if score >= 70
}
```

**Key functions:**
- `registerHash(hash, title, desc, score, verdict)` — register with AI result
- `certifyHash(hash)` — manually certify (score must be ≥ 70)
- `getCertificate(hash)` — get formatted certificate data
- `getUserHashes(address)` — get all hashes by a user

### Run Contract Tests

```bash
cd contracts
npx hardhat test
```

---

## 💳 X402 Payment Protocol

The X402 middleware requires payment before AI analysis:

| Header      | Format                                                 |
| ----------- | ------------------------------------------------------ |
| `X-Payment` | `{"txHash":"0x...","amount":"0.001","to":"0xADDRESS"}` |
| `X-Payment` | `bypass` (demo mode)                                   |

- Verifies on-chain that the transaction exists, correct recipient, and sufficient amount
- Prevents replay attacks with in-memory txHash cache
- Returns `402 Payment Required` with payment details if missing

---

## 🤖 AI Service

- **Images**: GPT-4o Vision with structured originality prompt
- **Documents**: GPT-4o-mini text analysis
- **Fallback**: Deterministic mock results when `OPENAI_API_KEY` is not set

---

## 📦 SDK

```bash
npm install facinet-sdk
```

```js
import { verify, getCertificate, FacinetClient } from 'facinet-sdk';

// Quick verify
const result = await verify('sha256hash...', { apiUrl: 'http://localhost:3001' });

// Full client
const client = new FacinetClient({ apiUrl: 'http://localhost:3001' });
const reg = await client.register(file, 'My Artwork');
```

See [`sdk/README.md`](sdk/README.md) for full documentation.

---

## 🔧 Environment Variables

### Backend (`backend/.env`)

| Variable           | Description                        | Default                 |
| ------------------ | ---------------------------------- | ----------------------- |
| `ETHEREUM_RPC_URL` | Ethereum JSON-RPC endpoint         | `http://127.0.0.1:8545` |
| `PRIVATE_KEY`      | Deployer wallet private key        | Hardhat account #0      |
| `CONTRACT_ADDRESS` | Deployed contract address          | Set by deploy script    |
| `PORT`             | API server port                    | `3001`                  |
| `FRONTEND_URL`     | CORS origin                        | `http://localhost:5173` |
| `OPENAI_API_KEY`   | OpenAI API key (blank = mock mode) | —                       |
| `PAYMENT_ADDRESS`  | X402 payment recipient             | Hardhat account #1      |

### Frontend (`frontend/.env`)

| Variable               | Description            | Default                 |
| ---------------------- | ---------------------- | ----------------------- |
| `VITE_API_URL`         | Backend API URL        | `http://localhost:3001` |
| `VITE_PAYMENT_ADDRESS` | X402 payment recipient | Same as backend         |
| `VITE_NETWORK`         | Network name           | `localhost`             |

---

## 🏆 Why This Wins

- **Technical depth** — AI + blockchain + Web3 payments in one flow
- **Real use case** — copyright is a genuine pain point for artists
- **SDK = ecosystem** — shows product thinking beyond the demo
- **X402 = cutting edge** — most teams won't have Web3 payments working
- **UX polish** — certificate page is shareable, looks real
- **Working demo** — every button does something real

---

## License

MIT
