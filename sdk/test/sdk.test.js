/**
 * facinet-sdk test suite.
 * Uses a lightweight mock of fetch for testing without a running server.
 *
 * Run: node --experimental-vm-modules test/sdk.test.js
 */

import { verify, getCertificate, FacinetClient } from '../src/index.js';
import assert from 'node:assert';
import { describe, it, before, after } from 'node:test';

/* ── Mock HTTP server ── */
import { createServer } from 'node:http';

const MOCK_CERT = {
    fileHash: 'abc123def456',
    owner: '0x1234567890abcdef1234567890abcdef12345678',
    title: 'Sunset Painting',
    registeredAt: 1700000000,
    originalityScore: 85,
    aiVerdict: 'ORIGINAL',
    certified: true,
    certCount: 1,
    description: 'Unique composition with vivid colors.',
    verifyUrl: '/cert/abc123def456',
};

let server;
let apiUrl;

before(async () => {
    server = createServer((req, res) => {
        res.setHeader('Content-Type', 'application/json');

        if (req.url === '/api/certificate/abc123def456') {
            res.writeHead(200);
            res.end(JSON.stringify(MOCK_CERT));
        } else if (req.url?.startsWith('/api/certificate/')) {
            res.writeHead(404);
            res.end(JSON.stringify({ error: 'Certificate not found' }));
        } else if (req.url === '/api/verify' && req.method === 'POST') {
            res.writeHead(200);
            res.end(JSON.stringify({
                fileHash: 'newhash123',
                fileName: 'test.png',
                fileSize: 1024,
                alreadyRegistered: false,
                analysis: {
                    originalityScore: 90,
                    verdict: 'ORIGINAL',
                    reasoning: 'Highly unique.',
                    styleInfluences: ['Impressionism'],
                    confidence: 88,
                },
                blockchain: {
                    transactionHash: '0xabc',
                    blockNumber: 42,
                    registeredBy: '0xdeployer',
                },
                certificate: {
                    id: 'newhash123',
                    issuedAt: new Date().toISOString(),
                    verifyUrl: '/cert/newhash123',
                    certified: true,
                },
            }));
        } else {
            res.writeHead(404);
            res.end(JSON.stringify({ error: 'Not found' }));
        }
    });

    await new Promise((resolve) => {
        server.listen(0, '127.0.0.1', () => {
            const addr = server.address();
            apiUrl = `http://127.0.0.1:${addr.port}`;
            resolve();
        });
    });
});

after(() => {
    server.close();
});

/* ── Tests ── */

describe('verify()', () => {
    it('returns exists=true for a known hash', async () => {
        const result = await verify('abc123def456', { apiUrl });
        assert.strictEqual(result.exists, true);
        assert.strictEqual(result.record.owner, MOCK_CERT.owner);
        assert.strictEqual(result.record.originalityScore, 85);
        assert.strictEqual(result.record.aiVerdict, 'ORIGINAL');
    });

    it('returns exists=false for an unknown hash', async () => {
        const result = await verify('unknownhash999', { apiUrl });
        assert.strictEqual(result.exists, false);
        assert.strictEqual(result.record, null);
    });

    it('handles 0x prefix gracefully', async () => {
        const result = await verify('0xabc123def456', { apiUrl });
        assert.strictEqual(result.exists, true);
    });
});

describe('getCertificate()', () => {
    it('returns certificate for a known hash', async () => {
        const result = await getCertificate('abc123def456', { apiUrl });
        assert.ok(result.certificate);
        assert.strictEqual(result.certificate.title, 'Sunset Painting');
        assert.strictEqual(result.certificate.certified, true);
        assert.strictEqual(result.certificate.originalityScore, 85);
    });

    it('returns null certificate for unknown hash', async () => {
        const result = await getCertificate('nope', { apiUrl });
        assert.strictEqual(result.certificate, null);
    });
});

describe('FacinetClient', () => {
    it('creates a client instance', () => {
        const client = new FacinetClient({ apiUrl });
        assert.ok(client);
        assert.strictEqual(client.apiUrl, apiUrl);
    });

    it('verify() works via client', async () => {
        const client = new FacinetClient({ apiUrl });
        const result = await client.verify('abc123def456');
        assert.strictEqual(result.exists, true);
        assert.strictEqual(result.record.title, 'Sunset Painting');
    });

    it('getCertificate() works via client', async () => {
        const client = new FacinetClient({ apiUrl });
        const result = await client.getCertificate('abc123def456');
        assert.ok(result.certificate);
        assert.strictEqual(result.certificate.aiVerdict, 'ORIGINAL');
    });
});
