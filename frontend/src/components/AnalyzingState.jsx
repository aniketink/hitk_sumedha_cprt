import { useState, useEffect } from 'react';

const MESSAGES = [
    'Comparing to known artworks…',
    'Checking style signatures…',
    'Running blockchain lookup…',
    'Evaluating composition uniqueness…',
    'Scanning color palette DNA…',
];

/**
 * Full-screen overlay shown while AI analysis is in progress.
 */
export default function AnalyzingState() {
    const [msgIndex, setMsgIndex] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setMsgIndex((prev) => (prev + 1) % MESSAGES.length);
        }, 2000);
        return () => clearInterval(timer);
    }, []);

    return (
        <div className="analyzing-overlay" id="analyzing-overlay" role="alert" aria-live="polite">
            <div className="analyzing-hex-ring">
                <svg viewBox="0 0 120 120" fill="none">
                    <path
                        d="M60 10 L104 32 L104 88 L60 110 L16 88 L16 32 Z"
                        stroke="var(--vault-gold)"
                        strokeWidth="2"
                        fill="none"
                        opacity="0.3"
                    />
                    <path
                        d="M60 25 L92 42 L92 78 L60 95 L28 78 L28 42 Z"
                        stroke="var(--vault-gold)"
                        strokeWidth="1.5"
                        fill="none"
                        opacity="0.6"
                    />
                    <path
                        d="M60 40 L80 52 L80 68 L60 80 L40 68 L40 52 Z"
                        stroke="var(--vault-gold)"
                        strokeWidth="1"
                        fill="rgba(196, 154, 60, 0.1)"
                    />
                    <circle cx="60" cy="60" r="6" fill="var(--vault-gold)" opacity="0.8">
                        <animate attributeName="r" values="4;8;4" dur="1.5s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.8;0.3;0.8" dur="1.5s" repeatCount="indefinite" />
                    </circle>
                </svg>
            </div>

            <h2 className="analyzing-text">Scanning for Originality</h2>
            <p className="analyzing-sub" key={msgIndex}>
                {MESSAGES[msgIndex]}
            </p>
        </div>
    );
}
