const { ethers } = require("ethers");

const PAYMENT_AMOUNT = ethers.parseEther("0.001");

/** In-memory cache of verified tx hashes to prevent reuse */
const verifiedTxHashes = new Map();

/**
 * X402 payment verification middleware.
 * Checks the X-Payment header for a valid on-chain transaction.
 *
 * Header format: X-Payment: {"txHash":"0x...","amount":"0.001","to":"0xRELAYER"}
 * Special value:  X-Payment: bypass  (for demo mode when MetaMask is absent)
 */
async function x402Auth(req, res, next) {
    const paymentHeader = req.headers["x-payment"];
    const paymentAddress = process.env.PAYMENT_ADDRESS;

    /* ── No payment address configured → skip payment requirement ── */
    if (!paymentAddress) {
        req.paymentBypassed = true;
        return next();
    }

    /* ── No header at all ── */
    if (!paymentHeader) {
        return res.status(402).json({
            error: "Payment required",
            amount: "0.001",
            currency: "ETH",
            to: paymentAddress,
            protocol: "X402",
        });
    }

    /* ── Demo bypass ── */
    if (paymentHeader === "bypass") {
        req.paymentBypassed = true;
        return next();
    }

    /* ── Parse header ── */
    let payment;
    try {
        payment = JSON.parse(paymentHeader);
    } catch {
        return res.status(402).json({
            error: "Invalid X-Payment header: must be valid JSON",
            amount: "0.001",
            currency: "ETH",
            to: paymentAddress,
        });
    }

    const { txHash } = payment;

    if (!txHash || typeof txHash !== "string" || !txHash.startsWith("0x")) {
        return res.status(402).json({
            error: "Invalid X-Payment: missing or malformed txHash",
            amount: "0.001",
            currency: "ETH",
            to: paymentAddress,
        });
    }

    /* ── Prevent replay ── */
    if (verifiedTxHashes.has(txHash)) {
        return res.status(402).json({
            error: "Transaction already used for a previous request",
            txHash,
        });
    }

    /* ── Verify on-chain ── */
    try {
        const rpcUrl = process.env.ETHEREUM_RPC_URL || "http://127.0.0.1:8545";
        const provider = new ethers.JsonRpcProvider(rpcUrl);
        const tx = await provider.getTransaction(txHash);

        if (!tx) {
            return res.status(402).json({
                error: "Transaction not found on-chain",
                txHash,
            });
        }

        /* Verify recipient */
        if (tx.to && tx.to.toLowerCase() !== paymentAddress.toLowerCase()) {
            return res.status(402).json({
                error: `Transaction recipient mismatch: expected ${paymentAddress}, got ${tx.to}`,
                txHash,
            });
        }

        /* Verify amount */
        if (tx.value < PAYMENT_AMOUNT) {
            return res.status(402).json({
                error: `Insufficient payment: expected >= 0.001 ETH, got ${ethers.formatEther(tx.value)} ETH`,
                txHash,
            });
        }

        /* Mark as used */
        verifiedTxHashes.set(txHash, {
            verifiedAt: Date.now(),
            from: tx.from,
            value: ethers.formatEther(tx.value),
        });

        /* Cleanup old entries (keep last 10,000) */
        if (verifiedTxHashes.size > 10000) {
            const oldest = verifiedTxHashes.keys().next().value;
            verifiedTxHashes.delete(oldest);
        }

        req.paymentVerified = true;
        req.paymentTxHash = txHash;
        return next();
    } catch (err) {
        console.error(`X402 verification error: ${err.message}`);
        return res.status(402).json({
            error: "Failed to verify transaction on-chain",
            details: err.message,
        });
    }
}

module.exports = { x402Auth };
