import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getHistory } from '../services/api';

/**
 * Shows the user's past registrations fetched from the blockchain.
 *
 * @param {{ walletAddress: string|null }} props
 */
export default function HistoryTab({ walletAddress }) {
    const navigate = useNavigate();
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!walletAddress) {
            setRecords([]);
            return;
        }

        let cancelled = false;
        setLoading(true);
        setError(null);

        getHistory(walletAddress)
            .then((data) => {
                if (!cancelled) {
                    setRecords(data.records || []);
                }
            })
            .catch((err) => {
                if (!cancelled) setError(err.message);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => { cancelled = true; };
    }, [walletAddress]);

    function getVerdictBadge(verdict) {
        const cls = verdict === 'ORIGINAL'
            ? 'badge-original'
            : verdict === 'DERIVATIVE'
                ? 'badge-derivative'
                : 'badge-suspicious';
        return <span className={`badge ${cls}`}>{verdict}</span>;
    }

    function formatDate(ts) {
        if (!ts) return '';
        return new Date(ts).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    }

    if (!walletAddress) return null;

    return (
        <div className="history-section" id="history-tab">
            <div className="history-header">
                <h3>Your Registrations</h3>
                {records.length > 0 && (
                    <span style={{ color: 'var(--vault-gray)', fontSize: '0.85rem' }}>
                        {records.length} record{records.length !== 1 ? 's' : ''}
                    </span>
                )}
            </div>

            {loading && (
                <div className="history-empty">
                    <p style={{ animation: 'pulse 1.5s ease-in-out infinite' }}>Loading registrations…</p>
                </div>
            )}

            {error && (
                <div className="history-empty">
                    <p style={{ color: 'var(--vault-red)' }}>Error: {error}</p>
                </div>
            )}

            {!loading && !error && records.length === 0 && (
                <div className="history-empty">
                    <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.3" style={{ marginBottom: 16 }}>
                        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                        <polyline points="14 2 14 8 20 8" />
                    </svg>
                    <p>No registrations yet</p>
                    <p style={{ fontSize: '0.85rem', marginTop: 4 }}>Upload your first work above to get started.</p>
                </div>
            )}

            {!loading && records.length > 0 && (
                <div className="history-grid">
                    {records.map((r, i) => (
                        <div
                            key={i}
                            className="history-row"
                            onClick={() => navigate(`/cert/${r.fileHash?.replace('0x', '')}`)}
                            style={{ cursor: 'pointer' }}
                        >
                            <span className="history-row-title">{r.title || 'Untitled'}</span>
                            <div className="history-row-meta">
                                {getVerdictBadge(r.aiVerdict)}
                                <span>{r.originalityScore}%</span>
                                <span>{formatDate(r.registeredAt)}</span>
                                <span style={{ color: 'var(--vault-gold)', fontSize: '0.8rem' }}>View →</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
