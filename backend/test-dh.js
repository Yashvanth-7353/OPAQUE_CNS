import crypto from 'crypto';

const BASE_URL = 'http://localhost:5000/api/dh';

async function testDHExchange() {
    console.log('--- Starting DH Exchange Test ---');

    try {
        // ==========================================
        // PHASE 1: Sender Initiates Exchange
        // ==========================================
        console.log('\n1. Sender initiating exchange...');
        const initRes = await fetch(`${BASE_URL}/initiate`, { method: 'POST' });
        const initData = await initRes.json();

        // 🚨 CRITICAL: Extract the session cookie so the backend remembers our private key
        const cookieHeader = initRes.headers.get('set-cookie');
        
        if (initData.status !== 'success') {
            throw new Error(`Initiate failed: ${initData.message}`);
        }

        const qrPayload = JSON.parse(initData.data.qrPayload);
        const senderPublicKey = qrPayload.publicKey;
        console.log('✅ Sender generated public key (simulated QR):', senderPublicKey.substring(0, 30) + '...');

        // ==========================================
        // PHASE 2: Simulate Recipient Device
        // ==========================================
        console.log('\n2. Simulating Recipient scanning QR and generating keys...');
        // The recipient reads the curve from the QR and generates their own keys
        const recipientECDH = crypto.createECDH(qrPayload.curve);
        recipientECDH.generateKeys();
        const recipientPublicKey = recipientECDH.getPublicKey('hex', 'compressed');
        
        console.log('✅ Recipient generated public key:', recipientPublicKey.substring(0, 30) + '...');

        // ==========================================
        // PHASE 3: Sender Completes Exchange
        // ==========================================
        console.log('\n3. Sender completing exchange with Recipient public key...');
        const completeRes = await fetch(`${BASE_URL}/complete`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                // Pass the cookie back to link this request to the generated private key
                'Cookie': cookieHeader 
            },
            body: JSON.stringify({ recipientPublicKey })
        });

        const completeData = await completeRes.json();

        if (completeData.status === 'success') {
            console.log('✅ Success!', completeData.message);
            console.log('The AES key is now securely stored in the server session, ready for encryption.');
        } else {
            throw new Error(`Complete failed: ${completeData.message}`);
        }

    } catch (error) {
        console.error('\n❌ Test Error:', error.message);
    }
}

testDHExchange();