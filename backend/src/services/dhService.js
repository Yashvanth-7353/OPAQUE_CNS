import crypto from 'crypto';

// Use a standard curve. secp256k1 is widely supported and secure.
const CURVE_NAME = 'secp256k1';

export const generateKeyPair = () => {
    const ecdh = crypto.createECDH(CURVE_NAME);
    ecdh.generateKeys();
    
    return {
        // The private key stays secret on the server/session
        privateKey: ecdh.getPrivateKey('hex'),
        // The public key goes into the QR code
        publicKey: ecdh.getPublicKey('hex', 'compressed') 
    };
};

export const computeSharedSecret = (privateKeyHex, otherPublicKeyHex) => {
    const ecdh = crypto.createECDH(CURVE_NAME);
    ecdh.setPrivateKey(privateKeyHex, 'hex');
    
    // Compute the raw shared secret
    const sharedSecret = ecdh.computeSecret(otherPublicKeyHex, 'hex', 'hex');
    
    // Derive the final 256-bit AES key using HKDF-SHA256
    // In a real scenario, you'd add a salt and specific info string
    const derivedKey = crypto.hkdfSync(
        'sha256', 
        Buffer.from(sharedSecret, 'hex'), 
        Buffer.alloc(0), // No salt for now
        Buffer.from('OPAQUE-AES-KEY', 'utf8'), // Info binding
        32 // 32 bytes = 256 bits
    );

    return {
        sharedSecret,
        aesKey: Buffer.from(derivedKey).toString('hex')
    };
};