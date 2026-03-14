/**
 * Animated horizontal bar showing originality score 0-100.
 * Red (0-40), Amber (41-70), Green (71-100).
 *
 * @param {{ score: number, animated?: boolean }} props
 */
export default function OriginBar({ score = 0, animated = true }) {
    const color = score >= 71 ? 'green' : score >= 41 ? 'amber' : 'red';
    const label = score >= 71 ? 'Original' : score >= 41 ? 'Derivative' : 'Suspicious';

    return (
        <div className="origin-bar-container" id="origin-bar">
            <div className="origin-bar-label">
                <span style={{ color: 'var(--vault-gray)' }}>Originality</span>
                <span style={{ color: `var(--vault-${color})` }}>{score}%  ·  {label}</span>
            </div>
            <div className="origin-bar-track">
                <div
                    className={`origin-bar-fill ${color}`}
                    style={{
                        width: animated ? `${score}%` : '0%',
                        transition: animated ? 'width 1.2s cubic-bezier(0.4, 0, 0.2, 1)' : 'none',
                    }}
                />
            </div>
        </div>
    );
}
