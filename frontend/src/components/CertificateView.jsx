import { useNavigate } from 'react-router-dom';

/**
 * Certificate of Originality component.
 * Renders a printable, shareable certificate with all verification details.
 *
 * @param {{ data: object }} props
 */
export default function CertificateView({ data }) {
    const navigate = useNavigate();

    if (!data) {
        return (
            <div className="certificate" style={{ textAlign: 'center', padding: 'var(--space-3xl)' }}>
                <p style={{ color: 'var(--vault-gray)' }}>No certificate data available.</p>
            </div>
        );
    }

    const {
        fileHash,
        title,
        owner,
        registeredAt,
        originalityScore,
        aiVerdict,
        certified,
        certCount,
        description,
    } = data;

    const score = originalityScore ?? 0;
    const color = score >= 71 ? 'green' : score >= 41 ? 'amber' : 'red';
    const dateStr = registeredAt
        ? new Date(typeof registeredAt === 'number' ? registeredAt * 1000 : registeredAt).toLocaleString()
        : 'N/A';

    function shortenAddress(addr) {
        if (!addr) return 'N/A';
        return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
    }

    function handlePrint() {
        window.print();
    }

    function handleShare() {
        const url = `${window.location.origin}/cert/${fileHash}`;
        navigator.clipboard.writeText(url).then(() => {
            const btn = document.getElementById('share-cert-btn');
            if (btn) {
                const original = btn.textContent;
                btn.textContent = 'Copied!';
                setTimeout(() => { btn.textContent = original; }, 2000);
            }
        });
    }

    return (
        <div className="certificate animate-up" id="certificate-view">
            <div className="certificate-logo">
                ⬡ ArtChain
            </div>
            <h2 className="certificate-title">Certificate of Originality</h2>
            <div className="certificate-divider" />

            <div className="certificate-field">
                <div className="certificate-field-label">Work Title</div>
                <div className="certificate-field-value" style={{ fontFamily: 'var(--font-display)', fontSize: '1.3rem' }}>
                    {title || 'Untitled Work'}
                </div>
            </div>

            <div className="certificate-field">
                <div className="certificate-field-label">Owner Address</div>
                <div className="certificate-field-value mono">{shortenAddress(owner)}</div>
            </div>

            <div className="certificate-field">
                <div className="certificate-field-label">Registration Date</div>
                <div className="certificate-field-value">{dateStr}</div>
            </div>

            <div className="certificate-score-section">
                <div className="certificate-score-item">
                    <div className={`certificate-score-number ${color}`}>{score}</div>
                    <div className="certificate-field-label">Originality Score</div>
                </div>
                <div className="certificate-score-item">
                    <div className={`badge badge-${aiVerdict === 'ORIGINAL' ? 'original' : aiVerdict === 'DERIVATIVE' ? 'derivative' : 'suspicious'}`}
                        style={{ fontSize: '1rem', padding: '8px 20px' }}>
                        {aiVerdict || 'N/A'}
                    </div>
                    <div className="certificate-field-label" style={{ marginTop: 8 }}>AI Verdict</div>
                </div>
            </div>

            {description && (
                <div className="certificate-field">
                    <div className="certificate-field-label">AI Analysis</div>
                    <div className="certificate-field-value" style={{ fontSize: '0.9rem', lineHeight: 1.6, color: 'var(--vault-cream-dim)' }}>
                        {description}
                    </div>
                </div>
            )}

            <div className="certificate-divider" />

            <div className="certificate-field">
                <div className="certificate-field-label">File Hash (SHA-256)</div>
                <div className="certificate-hash">{fileHash || 'N/A'}</div>
            </div>

            {certified && (
                <div style={{ margin: 'var(--space-lg) 0', color: 'var(--vault-green)', fontWeight: 600 }}>
                    ✓ Certified Original — {certCount || 0} verification{certCount !== 1 ? 's' : ''}
                </div>
            )}

            <div className="certificate-qr">Scan to verify</div>

            <div className="certificate-actions">
                <button className="btn btn-primary btn-sm" onClick={handlePrint}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="6 9 6 2 18 2 18 9" />
                        <path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2" />
                        <rect x="6" y="14" width="12" height="8" />
                    </svg>
                    Print
                </button>
                <button className="btn btn-secondary btn-sm" onClick={handleShare} id="share-cert-btn">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="18" cy="5" r="3" />
                        <circle cx="6" cy="12" r="3" />
                        <circle cx="18" cy="19" r="3" />
                        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
                        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
                    </svg>
                    Share Link
                </button>
                <button className="btn btn-secondary btn-sm" onClick={() => navigate('/')}>
                    ← Back
                </button>
            </div>
        </div>
    );
}
