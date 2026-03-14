import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useState, useCallback } from 'react';
import Header from './components/Header';
import Home from './pages/Home';
import Certificate from './pages/Certificate';

export default function App() {
    const [walletAddress, setWalletAddress] = useState(null);

    const connectWallet = useCallback(async () => {
        if (!window.ethereum) {
            return null;
        }
        try {
            const accounts = await window.ethereum.request({
                method: 'eth_requestAccounts',
            });
            if (accounts[0]) {
                setWalletAddress(accounts[0]);
                return accounts[0];
            }
        } catch {
            return null;
        }
        return null;
    }, []);

    const disconnectWallet = useCallback(() => {
        setWalletAddress(null);
    }, []);

    return (
        <BrowserRouter>
            <Header
                walletAddress={walletAddress}
                onConnect={connectWallet}
                onDisconnect={disconnectWallet}
            />
            <Routes>
                <Route
                    path="/"
                    element={<Home walletAddress={walletAddress} onConnect={connectWallet} />}
                />
                <Route path="/cert/:hash" element={<Certificate />} />
            </Routes>
        </BrowserRouter>
    );
}
