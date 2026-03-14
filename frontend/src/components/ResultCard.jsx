import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import OriginBar from './OriginBar';

/**
 * Displays AI analysis results with verdict badge, score, reasoning, and blockchain info.
 *
 * @param {{ result: object, onReset: () => void }} props
 */
export default function ResultCard({ result, onReset }) {
    const navigate = useNavigate();
    const [displayScore, setDisplayScore] = useState(0);

    const { analysis, blockchain, certificate, fileHash, fileName, alreadyRegistered } = result;
    const score = analysis?.originalityScore ?? 0;
    const color = score >= 71 ? 'green' : score >= 41 ? 'amber' : 'red';
    const verdictClass = analysis?.verdict === 'ORIGINAL'
        ? 'badge-original'
        : analysis?.verdict === 'DERIVATIVE'
            ? 'badge-derivative'
            : 'badge-suspicious';

    /* Animated count-up */
    useEffect(() => {
        let frame;
        const duration = 800;
        const start = performance.now();
        function animate(now) {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            setDisplayScore(Math.round(progress * score));
            if (progress < 1) frame = requestAnimationFrame(animate);
        }
        frame = requestAnimationFrame(animate);
        return () => cancelAnimationFrame(frame);
    }, [score]);

    function shortenHash(h) {
        if (!h) return 'N/A';
        return `${h.slice(0, 10)}…${h.slice(-8)}`;
    }

    function handleViewCert() {
        if (fileHash) navigate(`/cert/${fileHash}`);
    }

    function handleCopyHash() {
        if (fileHash) navigator.clipboard.writeText(fileHash);
    }

    return (
        <div className="card result-card" id="result-card">
            <div className="result-header">
                <div>
                    <span className={`badge ${verdictClass}`}>{analysis?.verdict || 'UNKNOWN'}</span>
                    {analysis?.mock && <span className="badge badge-demo" style={{ marginLeft: 8 }}>Demo Mode</span>}
                    {alreadyRegistered && (
                        <span className="badge badge-original" style={{ marginLeft: 8 }}>Already Registered</span>
                    )}
                </div>
                <div className={`result-score-big ${color}`}>{displayScore}</div>
            </div>

            <OriginBar score={score} />

            <p className="result-reasoning">{analysis?.reasoning}</p>

            {analysis?.styleInfluences?.length > 0 && (
                <div className="result-influences">
                    {analysis.styleInfluences.map((s, i) => (
                        <span key={i} className="tag">{s}</span>
                    ))}
                </div>
            )}

            <div className="result-blockchain">
                <div className="result-blockchain-row">
                    <span className="label">File</span>
                    <span className="value">{fileName}</span>
                </div>
                <div className="result-blockchain-row">
                    <span className="label">SHA-256</span>
                    <span className="value" style={{ cursor: 'pointer' }} onClick={handleCopyHash} title="Click to copy">
                        {shortenHash(fileHash)}
                    </span>
                </div>
                {blockchain?.transactionHash && (
                    <div className="result-blockchain-row">
                        <span className="label">Tx Hash</span>
                        <span className="value">{shortenHash(blockchain.transactionHash)}</span>
                    </div>
                )}
                {blockchain?.blockNumber && (
                    <div className="result-blockchain-row">
                        <span className="label">Block</span>
                        <span className="value">#{blockchain.blockNumber}</span>
                    </div>
                )}
                {blockchain?.error && (
                    <div className="result-blockchain-row">
                        <span className="label" style={{ color: 'var(--vault-red)' }}>⚠ Blockchain</span>
                        <span className="value" style={{ color: 'var(--vault-red)', fontSize: '0.8rem' }}>
                            {blockchain.error.slice(0, 80)}
                        </span>
                    </div>
                )}
                {analysis?.confidence && (
                    <div className="result-blockchain-row">
                        <span className="label">AI Confidence</span>
                        <span className="value">{analysis.confidence}%</span>
                    </div>
                )}
            </div>

            <div className="result-actions">
                {certificate && (
                    <button className="btn btn-primary" onClick={handleViewCert} id="view-cert-btn">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                            <line x1="16" y1="13" x2="8" y2="13" />
                            <line x1="16" y1="17" x2="8" y2="17" />
                        </svg>
                        View Certificate
                    </button>
                )}
                <button className="btn btn-secondary" onClick={onReset} id="new-upload-btn">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="23 4 23 10 17 10" />
                        <path d="M20.49 15a9 9 0 11-2.12-9.36L23 10" />
                    </svg>
                    New Upload
                </button>
            </div>
        </div>
    );
}
