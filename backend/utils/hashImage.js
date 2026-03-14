const crypto = require("crypto");

/**
 * Compute SHA-256 hash of a buffer. Returns a hex string (no 0x prefix).
 * @param {Buffer} buffer
 * @returns {string} hex hash
 */
function hashImage(buffer) {
    return crypto.createHash("sha256").update(buffer).digest("hex");
}

/**
 * Convert a hex string to bytes32 format (0x-prefixed, 64 hex chars).
 * @param {string} hex
 * @returns {string} bytes32
 */
function toBytes32(hex) {
    const clean = hex.startsWith("0x") ? hex.slice(2) : hex;
    return "0x" + clean.padEnd(64, "0").slice(0, 64);
}

module.exports = { hashImage, toBytes32 };
