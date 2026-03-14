/**
 * facinet-sdk — Main entry point.
 *
 * Provides both a class-based API (FacinetClient) and
 * standalone functions (verify, getCertificate) for flexibility.
 *
 * @example
 * // Standalone usage
 * import { verify, getCertificate } from 'facinet-sdk';
 * const result = await verify('sha256hash...');
 *
 * // Class-based usage
 * import { FacinetClient } from 'facinet-sdk';
 * const client = new FacinetClient({ apiUrl: 'https://api.artchain.io' });
 * const result = await client.verify('sha256hash...');
 */

import { verify as verifyFn } from './verify.js';
import { getCertificate as getCertFn } from './certificate.js';

export { verifyFn as verify };
export { getCertFn as getCertificate };

/**
 * FacinetClient — Full-featured SDK client for ArtChain.
 */
export class FacinetClient {
    /**
     * @param {{ apiUrl?: string, contractAddress?: string, rpcUrl?: string }} config
     */
    constructor(config = {}) {
        this.apiUrl = config.apiUrl || 'http://localhost:3001';
        this.contractAddress = config.contractAddress || null;
        this.rpcUrl = config.rpcUrl || null;
    }

    /**
     * Verify if a file hash exists on ArtChain.
     *
     * @param {string} fileHashOrPath - SHA-256 hash or file path (if File object).
     * @returns {Promise<{ exists: boolean, record?: object }>}
     */
    async verify(fileHashOrPath) {
        let hash = fileHashOrPath;

        /* If a File or Blob is passed, compute SHA-256 */
        if (typeof fileHashOrPath === 'object' && fileHashOrPath.arrayBuffer) {
            const buffer = await fileHashOrPath.arrayBuffer();
            const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            hash = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
        }

        return verifyFn(hash, { apiUrl: this.apiUrl });
    }

    /**
     * Get certificate data for a file hash.
     *
     * @param {string} hash - SHA-256 hash of the file.
     * @returns {Promise<{ certificate: object | null }>}
     */
    async getCertificate(hash) {
        return getCertFn(hash, { apiUrl: this.apiUrl });
    }

    /**
     * Register a file on ArtChain (upload + AI analysis + blockchain registration).
     *
     * @param {File|Blob} file - The file to register.
     * @param {string} title - Human-readable title.
     * @param {string} [description] - Optional description.
     * @returns {Promise<{ txHash: string, fileHash: string, analysis: object }>}
     */
    async register(file, title, description = '') {
        try {
            const formData = new FormData();
            formData.append('file', file);
            if (title) formData.append('title', title);
            if (description) formData.append('description', description);

            const res = await fetch(`${this.apiUrl}/api/verify`, {
                method: 'POST',
                headers: { 'X-Payment': 'bypass' },
                body: formData,
            });

            if (!res.ok) {
                const err = await res.json().catch(() => ({}));
                throw new Error(err.error || `Registration failed: ${res.status}`);
            }

            const data = await res.json();
            return {
                txHash: data.blockchain?.transactionHash || null,
                fileHash: data.fileHash,
                analysis: data.analysis,
                blockchain: data.blockchain,
                certificate: data.certificate,
            };
        } catch (err) {
            throw new Error(`Registration failed: ${err.message}`);
        }
    }
}

export default FacinetClient;
