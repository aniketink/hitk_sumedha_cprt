/**
 * certificate.js — getCertificate function for facinet-sdk.
 *
 * Quick usage:
 *   import { getCertificate } from 'facinet-sdk';
 *   const cert = await getCertificate('abc123...', { apiUrl: 'http://localhost:3001' });
 */

/**
 * Retrieve the certificate object for a registered file hash.
 *
 * @param {string} fileHash - The SHA-256 hash of the file.
 * @param {{ apiUrl?: string }} options
 * @returns {Promise<{ certificate: object | null }>}
 */
export async function getCertificate(fileHash, options = {}) {
    const apiUrl = options.apiUrl || 'http://localhost:3001';
    const cleanHash = fileHash.startsWith('0x') ? fileHash.slice(2) : fileHash;

    try {
        const res = await fetch(`${apiUrl}/api/certificate/${cleanHash}`);

        if (res.status === 404) {
            return { certificate: null };
        }

        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error || `API error: ${res.status}`);
        }

        const data = await res.json();
        return {
            certificate: {
                fileHash: data.fileHash,
                owner: data.owner,
                title: data.title,
                registeredAt: data.registeredAt,
                originalityScore: data.originalityScore,
                aiVerdict: data.aiVerdict,
                certified: data.certified,
                certCount: data.certCount,
                description: data.description,
                verifyUrl: data.verifyUrl,
            },
        };
    } catch (err) {
        throw new Error(`Failed to get certificate: ${err.message}`);
    }
}
