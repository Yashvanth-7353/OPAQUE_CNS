import { generateKeyPair, computeSharedSecret } from '../services/dhService.js';

export const initiateExchange = (req, res) => {
    try {
        const keys = generateKeyPair();
        
        // IMPORTANT: In production, store the privateKey securely in the user's session
        // or local storage, NEVER send it to the client if the backend is remote.
        // Assuming local backend operation for the air-gapped setup:
        req.session.privateKey = keys.privateKey;

        // The payload for the QR code
        const qrPayload = {
            publicKey: keys.publicKey,
            curve: 'secp256k1'
        };

        res.status(200).json({
            status: 'success',
            message: 'Sender key pair generated.',
            data: {
                qrPayload: JSON.stringify(qrPayload)
            }
        });
    } catch (error) {
        console.error('DH Initiate Error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to initiate exchange.' });
    }
};

export const completeExchange = (req, res) => {
    try {
        const { recipientPublicKey } = req.body;
        const myPrivateKey = req.session.privateKey;

        if (!recipientPublicKey || !myPrivateKey) {
            return res.status(400).json({ 
                status: 'error', 
                message: 'Missing keys to complete exchange.' 
            });
        }

        const { sharedSecret, aesKey } = computeSharedSecret(myPrivateKey, recipientPublicKey);

        // Store the AES key in the session for the upcoming encryption phase
        req.session.aesKey = aesKey;

        res.status(200).json({
            status: 'success',
            message: 'Shared secret established and AES key derived.',
            // We omit sending the keys back to the client to minimize network exposure
        });
    } catch (error) {
        console.error('DH Complete Error:', error);
        res.status(500).json({ status: 'error', message: 'Failed to complete exchange.' });
    }
};