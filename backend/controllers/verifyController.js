const { hashImage, toBytes32 } = require("../utils/hashImage");
const { analyseFile } = require("../services/aiService");
const blockchain = require("../services/blockchainService");

/**
 * POST /api/verify
 * Orchestrates: hash → check blockchain → AI analysis → register → respond.
 */
async function verifyFile(req, res, next) {
    try {
        if (!req.file) {
            return res.status(400).json({ error: "No file uploaded" });
        }

        const { buffer, originalname, mimetype, size } = req.file;
        const title = req.body.title || originalname || "Untitled";

        /* 1. Hash the file */
        const fileHashHex = hashImage(buffer);
        const fileHashBytes32 = toBytes32(fileHashHex);

        /* 2. Check if already registered */
        const existing = await blockchain.getRecord(fileHashBytes32);
        if (existing) {
            const cert = await blockchain.getCertificate(fileHashBytes32);
            return res.json({
                fileHash: fileHashHex,
                fileName: originalname,
                fileSize: size,
                alreadyRegistered: true,
                analysis: {
                    originalityScore: existing.originalityScore,
                    verdict: existing.aiVerdict,
                    reasoning: existing.description,
                    styleInfluences: [],
                    confidence: 100,
                },
                blockchain: {
                    transactionHash: null,
                    blockNumber: null,
                    registeredBy: existing.owner,
                    registeredAt: existing.timestamp,
                },
                certificate: cert
                    ? {
                        id: fileHashHex.slice(0, 16),
                        issuedAt: new Date(existing.timestamp * 1000).toISOString(),
                        verifyUrl: `/cert/${fileHashHex}`,
                        certified: cert.certified,
                    }
                    : null,
            });
        }

        /* 3. Run AI analysis */
        const analysis = await analyseFile(buffer, originalname, mimetype);

        /* 4. Register on blockchain */
        let blockchainResult;
        try {
            blockchainResult = await blockchain.registerHash(
                fileHashBytes32,
                title,
                analysis.reasoning || "",
                analysis.originalityScore,
                analysis.verdict
            );
        } catch (err) {
            console.error(`Blockchain registration failed: ${err.message}`);
            blockchainResult = {
                transactionHash: null,
                blockNumber: null,
                registeredBy: null,
                error: err.message,
            };
        }

        /* 5. Build response */
        const response = {
            fileHash: fileHashHex,
            fileName: originalname,
            fileSize: size,
            alreadyRegistered: false,
            analysis: {
                originalityScore: analysis.originalityScore,
                verdict: analysis.verdict,
                reasoning: analysis.reasoning,
                styleInfluences: analysis.styleInfluences || [],
                confidence: analysis.confidence,
                ...(analysis.mock && { mock: true, warning: analysis.warning }),
            },
            blockchain: {
                transactionHash: blockchainResult.transactionHash,
                blockNumber: blockchainResult.blockNumber,
                registeredBy: blockchainResult.registeredBy,
                ...(blockchainResult.error && { error: blockchainResult.error }),
            },
            certificate: {
                id: fileHashHex.slice(0, 16),
                issuedAt: new Date().toISOString(),
                verifyUrl: `/cert/${fileHashHex}`,
                certified: analysis.originalityScore >= 70,
            },
        };

        res.json(response);
    } catch (err) {
        next(err);
    }
}

/**
 * GET /api/certificate/:hash
 * Returns certificate data for a file hash.
 */
async function getCertificate(req, res, next) {
    try {
        const { hash } = req.params;
        const fileHashBytes32 = toBytes32(hash);

        const cert = await blockchain.getCertificate(fileHashBytes32);
        if (!cert) {
            return res.status(404).json({ error: "Certificate not found for this hash" });
        }

        const record = await blockchain.getRecord(fileHashBytes32);

        res.json({
            fileHash: hash,
            owner: cert.owner,
            title: cert.title,
            registeredAt: cert.registeredAt,
            originalityScore: cert.originalityScore,
            aiVerdict: cert.aiVerdict,
            certified: cert.certified,
            certCount: cert.certCount,
            description: record ? record.description : "",
            verifyUrl: `/cert/${hash}`,
        });
    } catch (err) {
        next(err);
    }
}

module.exports = { verifyFile, getCertificate };
