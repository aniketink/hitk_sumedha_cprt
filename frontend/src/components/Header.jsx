import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function Header({ walletAddress, onConnect, onDisconnect }) {
    const [connecting, setConnecting] = useState(false);

    async function handleConnect() {
        setConnecting(true);
        try {
            await onConnect();
        } finally {
            setConnecting(false);
        }
    }

    function shortenAddress(addr) {
        if (!addr) return '';
        return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
    }

    return (
        <header className="header" id="header">
            <div className="container header-inner">
                <Link to="/" className="header-logo">
                    <svg viewBox="0 0 32 32" fill="none">
                        <path
                            d="M16 2L28 9V23L16 30L4 23V9L16 2Z"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            fill="none"
                        />
                        <path
                            d="M16 2L28 9L16 16L4 9L16 2Z"
                            fill="currentColor"
                            opacity="0.15"
                        />
                        <circle cx="16" cy="16" r="4" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                    <span>Art<span style={{ color: 'var(--vault-gold)' }}>Chain</span></span>
                </Link>

                <div className="header-right">
                    {walletAddress ? (
                        <>
                            <span className="wallet-address">
                                {shortenAddress(walletAddress)}
                            </span>
                            <button
                                className="wallet-btn"
                                onClick={onDisconnect}
                                id="disconnect-wallet-btn"
                            >
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9" />
                                </svg>
                                Disconnect
                            </button>
                        </>
                    ) : (
                        <button
                            className="wallet-btn"
                            onClick={handleConnect}
                            disabled={connecting}
                            id="connect-wallet-btn"
                        >
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                                <line x1="1" y1="10" x2="23" y2="10" />
                            </svg>
                            {connecting ? 'Connecting…' : 'Connect Wallet'}
                        </button>
                    )}
                </div>
            </div>
        </header>
    );
}
