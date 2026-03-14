import { useState, useCallback } from 'react';
import HexGrid from '../components/HexGrid';
import StepProgress from '../components/StepProgress';
import UploadZone from '../components/UploadZone';
import AnalyzingState from '../components/AnalyzingState';
import ResultCard from '../components/ResultCard';
import HistoryTab from '../components/HistoryTab';
import { verifyFile } from '../services/api';
import { payForAnalysis, isWalletAvailable } from '../services/x402';

const STEPS = { UPLOAD: 0, ANALYZING: 1, REGISTERING: 2, CERTIFICATE: 3 };

/**
 * Home page — full upload → analyze → register → certificate flow.
 */
export default function Home({ walletAddress, onConnect }) {
    const [step, setStep] = useState(STEPS.UPLOAD);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);
    const [isDemo, setIsDemo] = useState(!isWalletAvailable());

    const handleFileReady = useCallback(async (file, hash) => {
        setError(null);
        setStep(STEPS.ANALYZING);

        try {
            /* X402 payment */
            let paymentHeader = 'bypass';
            if (isWalletAvailable()) {
                try {
                    paymentHeader = await payForAnalysis();
                    setIsDemo(false);
                } catch (payErr) {
                    if (payErr.message.includes('rejected')) {
                        setStep(STEPS.UPLOAD);
                        setError('Payment cancelled. Please approve the transaction to continue.');
                        return;
                    }
                    paymentHeader = 'bypass';
                    setIsDemo(true);
                }
            }

            setStep(STEPS.REGISTERING);

            /* Call backend */
            const data = await verifyFile(file, file.name, paymentHeader);
            setResult(data);
            setStep(STEPS.CERTIFICATE);
        } catch (err) {
            setError(err.message || 'Verification failed');
            setStep(STEPS.UPLOAD);
        }
    }, []);

    function handleReset() {
        setStep(STEPS.UPLOAD);
        setResult(null);
        setError(null);
    }

    return (
        <div className="page">
            <HexGrid />

            <div className="container">
                <div className="hero">
                    <h1 className="hero-title">
                        Verify. Register. <span>Protect.</span>
                    </h1>
                    <p className="hero-subtitle">
                        AI-powered copyright verification registered permanently on the Ethereum blockchain.
                    </p>
                    {isDemo && (
                        <span className="badge badge-demo" style={{ marginTop: 12, display: 'inline-flex' }}>
                            Demo mode — payments disabled
                        </span>
                    )}
                </div>

                <StepProgress currentStep={step} />

                <div className="main-content">
                    {error && (
                        <div
                            className="card animate-in"
                            style={{
                                borderColor: 'var(--vault-red)',
                                marginBottom: 'var(--space-lg)',
                                padding: 'var(--space-md) var(--space-lg)',
                            }}
                        >
                            <p style={{ color: 'var(--vault-red)', margin: 0 }}>⚠ {error}</p>
                        </div>
                    )}

                    {step === STEPS.UPLOAD && (
                        <UploadZone onFileReady={handleFileReady} disabled={false} />
                    )}

                    {(step === STEPS.ANALYZING || step === STEPS.REGISTERING) && (
                        <AnalyzingState />
                    )}

                    {step === STEPS.CERTIFICATE && result && (
                        <ResultCard result={result} onReset={handleReset} />
                    )}

                    <HistoryTab walletAddress={walletAddress} />
                </div>
            </div>
        </div>
    );
}
