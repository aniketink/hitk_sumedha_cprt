const PAYMENT_ADDRESS =
    import.meta.env.VITE_PAYMENT_ADDRESS ||
    '0x70997970C51812dc3A010C7d01b50e0d17dc79C8';

const PAYMENT_AMOUNT = '0.001';

/**
 * Check if MetaMask / window.ethereum is available.
 */
export function isWalletAvailable() {
    return typeof window !== 'undefined' && typeof window.ethereum !== 'undefined';
}

/**
 * Pay for analysis via X402 protocol.
 * Sends 0.001 ETH to the PAYMENT_ADDRESS using MetaMask.
 *
 * Returns the payment header string to include in the API request.
 * If wallet is not available, returns 'bypass' for demo mode.
 *
 * @returns {Promise<string>} payment header value
 */
export async function payForAnalysis() {
    if (!isWalletAvailable()) {
        return 'bypass';
    }

    try {
        const accounts = await window.ethereum.request({
            method: 'eth_requestAccounts',
        });

        if (!accounts || accounts.length === 0) {
            throw new Error('No accounts available');
        }

        const from = accounts[0];

        /* Convert 0.001 ETH to Wei in hex */
        const weiValue = BigInt(Math.floor(parseFloat(PAYMENT_AMOUNT) * 1e18));
        const hexValue = '0x' + weiValue.toString(16);

        const txHash = await window.ethereum.request({
            method: 'eth_sendTransaction',
            params: [
                {
                    from,
                    to: PAYMENT_ADDRESS,
                    value: hexValue,
                    gas: '0x5208', // 21000 gas for simple transfer
                },
            ],
        });

        return JSON.stringify({
            txHash,
            amount: PAYMENT_AMOUNT,
            to: PAYMENT_ADDRESS,
        });
    } catch (err) {
        if (err.code === 4001) {
            throw new Error('Transaction rejected by user');
        }
        if (err.code === -32603) {
            throw new Error('Insufficient funds for transaction');
        }
        throw new Error(err.message || 'Payment failed');
    }
}

/**
 * Get the payment info for display purposes.
 */
export function getPaymentInfo() {
    return {
        amount: PAYMENT_AMOUNT,
        currency: 'ETH',
        address: PAYMENT_ADDRESS,
        walletAvailable: isWalletAvailable(),
    };
}
