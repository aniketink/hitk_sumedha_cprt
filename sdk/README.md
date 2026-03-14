# facinet-sdk

> SDK for the **ArtChain** copyright verification platform.  
> Verify file hashes, retrieve certificates, and register intellectual property on the Ethereum blockchain.

## Installation

```bash
npm install facinet-sdk
```

## Quick Start

### Standalone Functions

```js
import { verify, getCertificate } from 'facinet-sdk';

// Check if a file hash is registered
const result = await verify('a1b2c3d4e5f6...', {
  apiUrl: 'https://api.artchain.io',
});

if (result.exists) {
  console.log('Registered by:', result.record.owner);
  console.log('Score:', result.record.originalityScore);
  console.log('Verdict:', result.record.aiVerdict);
}

// Get certificate data
const { certificate } = await getCertificate('a1b2c3d4e5f6...', {
  apiUrl: 'https://api.artchain.io',
});

if (certificate) {
  console.log('Title:', certificate.title);
  console.log('Certified:', certificate.certified);
}
```

### Class-Based API

```js
import { FacinetClient } from 'facinet-sdk';

const client = new FacinetClient({
  apiUrl: 'https://api.artchain.io',
  contractAddress: '0x...', // optional
  rpcUrl: 'https://mainnet.infura.io/v3/YOUR_KEY', // optional
});

// Verify a hash
const { exists, record } = await client.verify('sha256hash...');

// Verify a file directly (computes SHA-256 automatically)
const file = new File([buffer], 'artwork.png', { type: 'image/png' });
const result = await client.verify(file);

// Get certificate
const { certificate } = await client.getCertificate('sha256hash...');

// Register a new file (upload + AI analysis + blockchain)
const registration = await client.register(file, 'My Artwork', 'A beautiful painting');
console.log('TX Hash:', registration.txHash);
console.log('File Hash:', registration.fileHash);
console.log('AI Score:', registration.analysis.originalityScore);
```

## API Reference

### `verify(fileHash, options?)` → `Promise<{ exists, record? }>`

| Parameter | Type     | Description                              |
| --------- | -------- | ---------------------------------------- |
| fileHash  | `string` | SHA-256 hash (with or without 0x prefix) |
| options   | `object` | `{ apiUrl?: string }`                    |

Returns `{ exists: boolean, record: { owner, title, originalityScore, aiVerdict, ... } | null }`.

---

### `getCertificate(fileHash, options?)` → `Promise<{ certificate }>`

| Parameter | Type     | Description           |
| --------- | -------- | --------------------- |
| fileHash  | `string` | SHA-256 hash          |
| options   | `object` | `{ apiUrl?: string }` |

Returns `{ certificate: { fileHash, owner, title, originalityScore, aiVerdict, certified, certCount, ... } | null }`.

---

### `FacinetClient`

#### Constructor

```js
new FacinetClient({ apiUrl?, contractAddress?, rpcUrl? })
```

#### Methods

| Method                         | Returns                                   |
| ------------------------------ | ----------------------------------------- |
| `verify(hashOrFile)`           | `Promise<{ exists, record? }>`            |
| `getCertificate(hash)`         | `Promise<{ certificate }>`                |
| `register(file, title, desc?)` | `Promise<{ txHash, fileHash, analysis }>` |

## Running Tests

```bash
npm test
```

## Requirements

- Node.js >= 18.0.0
- An ArtChain API instance (or use `http://localhost:3001` for local dev)

## License

MIT
