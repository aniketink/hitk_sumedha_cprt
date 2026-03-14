const blockchain = require("../services/blockchainService");

/**
 * GET /api/history/:address
 * Returns all registrations by a specific wallet address.
 */
async function getHistory(req, res, next) {
    try {
        const { address } = req.params;

        if (!address || !address.startsWith("0x") || address.length !== 42) {
            return res.status(400).json({ error: "Invalid Ethereum address" });
        }

        const records = await blockchain.getUserHashes(address);

        res.json({
            address,
            count: records.length,
            records: records.map((r) => ({
                fileHash: r.fileHash,
                title: r.title,
                originalityScore: r.originalityScore,
                aiVerdict: r.aiVerdict,
                certified: r.certified,
                timestamp: r.timestamp,
                registeredAt: new Date(r.timestamp * 1000).toISOString(),
                verifyUrl: `/cert/${r.fileHash.replace("0x", "")}`,
            })),
        });
    } catch (err) {
        next(err);
    }
}

/**
 * GET /api/stats
 * Returns contract-level statistics.
 */
async function getStats(req, res, next) {
    try {
        const info = await blockchain.getContractInfo();
        res.json(info || { error: "Could not fetch contract info" });
    } catch (err) {
        next(err);
    }
}

module.exports = { getHistory, getStats };
