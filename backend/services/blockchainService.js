const { ethers } = require("ethers");
const fs = require("fs");
const path = require("path");

/* ── Load ABI ── */
let ABI;
const abiPath = path.resolve(__dirname, "../abi.json");
const artifactPath = path.resolve(
    __dirname,
    "../../contracts/artifacts/contracts/CopyrightVerifier.sol/CopyrightVerifier.json"
);

if (fs.existsSync(abiPath)) {
    ABI = JSON.parse(fs.readFileSync(abiPath, "utf-8"));
} else if (fs.existsSync(artifactPath)) {
    const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf-8"));
    ABI = artifact.abi;
} else {
    /* Inline minimal ABI as fallback */
    ABI = [
        "function registerHash(bytes32,string,string,uint8,string) external",
        "function certifyHash(bytes32) external",
        "function hashExists(bytes32) external view returns (bool)",
        "function getRecord(bytes32) external view returns (tuple(bytes32 fileHash,address owner,uint256 timestamp,string title,string description,uint8 originalityScore,string aiVerdict,uint256 certCount,bool certified))",
        "function getCertificate(bytes32) external view returns (tuple(bytes32 fileHash,address owner,uint256 registeredAt,string title,uint8 originalityScore,string aiVerdict,bool certified,uint256 certCount))",
        "function getContractInfo() external view returns (uint8,address,uint256)",
        "function getUserHashes(address) external view returns (bytes32[])",
        "event HashRegistered(bytes32 indexed,address indexed,string,uint8,string)",
        "event AIScoreRecorded(bytes32 indexed,uint8,string)",
    ];
}

/**
 * Create a provider, wallet, and contract instance.
 */
function getContract() {
    const rpcUrl = process.env.ETHEREUM_RPC_URL || "http://127.0.0.1:8545";
    const provider = new ethers.JsonRpcProvider(rpcUrl);
    const wallet = new ethers.Wallet(process.env.PRIVATE_KEY, provider);
    const contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, ABI, wallet);
    return { provider, wallet, contract };
}

/**
 * Check if a hash is already registered on-chain.
 */
async function checkHashExists(fileHashBytes32) {
    try {
        const { contract } = getContract();
        return await contract.hashExists(fileHashBytes32);
    } catch (err) {
        console.error(`Blockchain hashExists check failed: ${err.message}`);
        return false;
    }
}

/**
 * Get on-chain record for a hash.
 */
async function getRecord(fileHashBytes32) {
    try {
        const { contract } = getContract();
        const record = await contract.getRecord(fileHashBytes32);
        return formatRecord(record);
    } catch (err) {
        if (err.message.includes("HashNotFound")) return null;
        throw err;
    }
}

/**
 * Register a new hash on-chain.
 */
async function registerHash(fileHashBytes32, title, description, originalityScore, aiVerdict) {
    const { contract } = getContract();

    const tx = await contract.registerHash(
        fileHashBytes32,
        title,
        description,
        originalityScore,
        aiVerdict
    );
    const receipt = await tx.wait();

    return {
        transactionHash: receipt.hash,
        blockNumber: Number(receipt.blockNumber),
        registeredBy: receipt.from || (await contract.runner.getAddress()),
    };
}

/**
 * Get certificate data for a hash.
 */
async function getCertificate(fileHashBytes32) {
    try {
        const { contract } = getContract();
        const cert = await contract.getCertificate(fileHashBytes32);
        return {
            fileHash: cert.fileHash,
            owner: cert.owner,
            registeredAt: Number(cert.registeredAt),
            title: cert.title,
            originalityScore: Number(cert.originalityScore),
            aiVerdict: cert.aiVerdict,
            certified: cert.certified,
            certCount: Number(cert.certCount),
        };
    } catch (err) {
        if (err.message.includes("HashNotFound")) return null;
        throw err;
    }
}

/**
 * Get all hashes registered by a user.
 */
async function getUserHashes(address) {
    try {
        const { contract } = getContract();
        const hashes = await contract.getUserHashes(address);
        const records = [];
        for (const hash of hashes) {
            try {
                const record = await contract.getRecord(hash);
                records.push(formatRecord(record));
            } catch {
                /* skip broken records */
            }
        }
        return records;
    } catch (err) {
        console.error(`getUserHashes failed: ${err.message}`);
        return [];
    }
}

/**
 * Get contract info.
 */
async function getContractInfo() {
    try {
        const { contract } = getContract();
        const [threshold, owner, total] = await contract.getContractInfo();
        return {
            certThreshold: Number(threshold),
            owner,
            totalRegistrations: Number(total),
        };
    } catch (err) {
        console.error(`getContractInfo failed: ${err.message}`);
        return null;
    }
}

/**
 * Format a raw Solidity Record struct into a plain object.
 */
function formatRecord(record) {
    return {
        fileHash: record.fileHash,
        owner: record.owner,
        timestamp: Number(record.timestamp),
        title: record.title,
        description: record.description,
        originalityScore: Number(record.originalityScore),
        aiVerdict: record.aiVerdict,
        certCount: Number(record.certCount),
        certified: record.certified,
    };
}

module.exports = {
    checkHashExists,
    getRecord,
    registerHash,
    getCertificate,
    getUserHashes,
    getContractInfo,
};
