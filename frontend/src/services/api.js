const API_URL = import.meta.env.VITE_API_URL || '';

/**
 * Upload a file for verification.
 * @param {File} file
 * @param {string} title
 * @param {string|null} paymentHeader - X402 payment header value
 * @returns {Promise<object>}
 */
export async function verifyFile(file, title, paymentHeader) {
    try {
        const formData = new FormData();
        formData.append('file', file);
        if (title) formData.append('title', title);

        const headers = {};
        if (paymentHeader) {
            headers['X-Payment'] = paymentHeader;
        }

        const res = await fetch(`${API_URL}/api/verify`, {
            method: 'POST',
            headers,
            body: formData,
        });

        if (!res.ok) {
            const err = await res.json().catch(() => ({ error: res.statusText }));
            throw new Error(err.error || `Server error: ${res.status}`);
        }

        return await res.json();
    } catch (err) {
        throw new Error(err.message || 'Failed to verify file');
    }
}

/**
 * Fetch certificate data for a file hash.
 * @param {string} hash
 * @returns {Promise<object>}
 */
export async function getCertificate(hash) {
    try {
        const res = await fetch(`${API_URL}/api/certificate/${hash}`);
        if (!res.ok) {
            const err = await res.json().catch(() => ({ error: res.statusText }));
            throw new Error(err.error || `Certificate not found`);
        }
        return await res.json();
    } catch (err) {
        throw new Error(err.message || 'Failed to fetch certificate');
    }
}

/**
 * Fetch registration history for an address.
 * @param {string} address
 * @returns {Promise<object>}
 */
export async function getHistory(address) {
    try {
        const res = await fetch(`${API_URL}/api/history/${address}`);
        if (!res.ok) {
            const err = await res.json().catch(() => ({ error: res.statusText }));
            throw new Error(err.error || 'Failed to fetch history');
        }
        return await res.json();
    } catch (err) {
        throw new Error(err.message || 'Failed to fetch history');
    }
}

/**
 * Fetch contract stats.
 * @returns {Promise<object>}
 */
export async function getStats() {
    try {
        const res = await fetch(`${API_URL}/api/stats`);
        if (!res.ok) return null;
        return await res.json();
    } catch {
        return null;
    }
}

/**
 * Health check.
 * @returns {Promise<object>}
 */
export async function healthCheck() {
    try {
        const res = await fetch(`${API_URL}/api/health`);
        return await res.json();
    } catch {
        return { status: 'error' };
    }
}
