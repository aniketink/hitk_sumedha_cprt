import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import CertificateView from '../components/CertificateView';
import { getCertificate } from '../services/api';

/**
 * Public certificate page at /cert/:hash
 * Anyone can verify ownership by visiting this URL.
 */
export default function Certificate() {
    const { hash } = useParams();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!hash) {
            setLoading(false);
            setError('No hash provided');
            return;
        }

        let cancelled = false;
        setLoading(true);
        setError(null);

        getCertificate(hash)
            .then((cert) => {
                if (!cancelled) {
                    setData({ ...cert, fileHash: hash });
                }
            })
            .catch((err) => {
                if (!cancelled) setError(err.message);
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => { cancelled = true; };
    }, [hash]);

    if (loading) {
        return (
            <div className="page">
                <div className="container" style={{ textAlign: 'center', paddingTop: 'var(--space-3xl)' }}>
                    <div style={{ animation: 'pulse 1.5s ease-in-out infinite', color: 'var(--vault-gold)', fontSize: '1.2rem' }}>
                        Loading certificate…
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="page">
                <div className="container" style={{ textAlign: 'center', paddingTop: 'var(--space-3xl)' }}>
                    <div className="card" style={{ maxWidth: 500, margin: '0 auto', borderColor: 'var(--vault-red)' }}>
                        <h3 style={{ color: 'var(--vault-red)', marginBottom: 'var(--space-md)' }}>Certificate Not Found</h3>
                        <p style={{ color: 'var(--vault-gray)', fontSize: '0.9rem' }}>
                            {error}
                        </p>
                        <p style={{ color: 'var(--vault-gray)', fontSize: '0.8rem', marginTop: 'var(--space-md)' }}>
                            Hash: <code style={{ color: 'var(--vault-gold)' }}>{hash}</code>
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="page">
            <div className="container">
                <CertificateView data={data} />
            </div>
        </div>
    );
}
