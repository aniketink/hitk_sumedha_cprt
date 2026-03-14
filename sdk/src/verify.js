/**
 * verify.js — Standalone verify function for facinet-sdk.
 *
 * Quick usage without creating a FacinetClient instance:
 *   import { verify } from 'facinet-sdk';
 *   const result = await verify('abc123...', { apiUrl: 'http://localhost:3001' });
 */

/**
 * Verify whether a file hash exists on the ArtChain platform.
 *
 * @param {string} fileHash - The SHA-256 hash of the file to verify.
 * @param {{ apiUrl?: string }} options
 * @returns {Promise<{ exists: boolean, record?: object }>}
 */
export async function verify(fileHash, options = {}) {
    const apiUrl = options.apiUrl || 'http://localhost:3001';
    const cleanHash = fileHash.startsWith('0x') ? fileHash.slice(2) : fileHash;

    try {
        const res = await fetch(`${apiUrl}/api/certificate/${cleanHash}`);

        if (res.status === 404) {
            return { exists: false, record: null };
        }

        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error || `API error: ${res.status}`);
        }

        const data = await res.json();
        return {
            exists: true,
            record: {
                fileHash: data.fileHash,
                owner: data.owner,
                title: data.title,
                registeredAt: data.registeredAt,
                originalityScore: data.originalityScore,
                aiVerdict: data.aiVerdict,
                certified: data.certified,
            },
        };
    } catch (err) {
        throw new Error(`Verification failed: ${err.message}`);
    }
}
