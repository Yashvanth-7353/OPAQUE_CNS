# OPAQUE – Optical Protocol for Air-Gapped Untraced Key Exchange and Forensic Attribution

## Overview

OPAQUE (Optical Protocol for Air-Gapped Untraced Key Exchange and Forensic Attribution) is a secure document-sharing system that enables:

1. **Air-gapped cryptographic key exchange** using QR-code-based Diffie–Hellman key agreement.
2. **Confidential document encryption** using AES-256-CBC.
3. **Recipient-specific invisible watermark embedding** using zero-width Unicode characters.
4. **Forensic leak attribution**, allowing identification of the recipient responsible for a leaked document.

The system eliminates network-based key transmission during the key exchange phase while preserving confidentiality and providing cryptographically verifiable attribution of leaked documents.

---

# Problem Statement

Traditional document-sharing systems face two major security issues:

### 1. Metadata Leakage During Key Exchange

Even when encrypted communication channels such as TLS are used, cryptographic key exchanges generate metadata that can be observed by:

- Network observers
- Internet service providers
- Compromised routers
- Insider attackers

Such metadata may reveal:

- Communication patterns
- Timing information
- Packet characteristics

This becomes critical in highly sensitive environments where metadata exposure itself is unacceptable.

### 2. Lack of Post-Delivery Attribution

After a document is distributed to multiple recipients:

- Copies become visually identical.
- Unauthorized redistribution cannot be traced.
- Existing systems provide limited or proprietary tracking mechanisms.

As a result, identifying the source of a leaked document becomes extremely difficult.

---

# Motivation

Most existing solutions address either:

- Secure key exchange
- Document attribution

but rarely both together.

OPAQUE combines:

- Air-gapped key establishment
- Strong encryption
- Invisible recipient-specific watermarking
- Cryptographic leak attribution

into a single open-source framework requiring only:

- A display screen
- A camera

No specialized hardware is required.

---

# Objectives

The project aims to:

- Establish shared encryption keys without transmitting cryptographic material over a network.
- Encrypt sensitive documents using strong symmetric cryptography.
- Embed invisible recipient-specific identifiers into documents.
- Preserve embedded identifiers after encryption and decryption.
- Attribute leaked documents to specific recipients with cryptographic certainty.
- Provide a simple cross-platform user interface.

---

# Proposed Solution

The protocol operates in three phases.

## Phase 1 – Optical Key Exchange

Two co-located devices establish a shared secret using a QR-code-based Diffie–Hellman exchange.

### Sender

- Generates Diffie–Hellman parameters.
- Computes a public key.
- Encodes the public key into a QR code.
- Displays the QR code.

### Recipient

- Scans the QR code.
- Generates its own key pair.
- Computes a shared secret.
- Displays its public key as another QR code.

### Sender

- Scans the recipient QR code.
- Computes the same shared secret.

Both devices independently derive an AES encryption key using HKDF-SHA256.

No cryptographic key material is transmitted through any network channel.

---

## Phase 2 – Watermarking and Encryption

Before encryption:

1. Recipient identity is combined with the shared secret.
2. HMAC-SHA256 generates a recipient-specific token.
3. The token is converted into binary form.
4. Binary bits are mapped into zero-width Unicode characters:
   - U+200B (binary 0)
   - U+200C (binary 1)
5. The resulting invisible watermark is embedded into the document.

The watermarked document is then encrypted using:

- AES-256-CBC
- Random 128-bit Initialization Vector (IV)

---

## Phase 3 – Forensic Attribution

If a document leak occurs:

1. The leaked plaintext document is submitted.
2. Embedded zero-width Unicode characters are extracted.
3. The hidden token is reconstructed.
4. HMAC values are recomputed for every authorized recipient.
5. A constant-time comparison identifies the matching recipient.

The responsible recipient can therefore be identified with cryptographic certainty.

---

# System Features

## Optical Diffie–Hellman Key Exchange

- QR-code-based communication
- Air-gapped operation
- No network transmission of keys
- Bidirectional QR scanning

---

## Shared Secret Derivation

- Diffie–Hellman key agreement
- HKDF-SHA256 key derivation
- AES-256 key generation

---

## Recipient-Specific Watermarking

- Invisible watermark insertion
- HMAC-SHA256 token generation
- Unique watermark per recipient
- Watermark preservation across encryption/decryption

---

## AES-256-CBC Encryption

- Strong symmetric encryption
- Random IV generation
- PKCS#7 padding
- Secure decryption pipeline

---

## Forensic Leak Attribution

- Watermark extraction
- Recipient verification
- Tamper detection
- Constant-time comparison

---

## Cross-Platform Interface

- Browser-based UI using Next.js
- Desktop and mobile camera support
- QR generation and scanning
- Upload/download workflow

---

# Technology Stack

## Frontend

### Next.js

Used for:

- User interface
- QR code display
- Camera access
- QR scanning
- File upload/download
- Forensic attribution dashboard

### Additional Frontend Libraries

- React
- jsQR
- qrcode
- Bootstrap 5

---

## Backend

### Node.js

Runtime environment for server-side logic.

### Express.js

Provides:

- REST APIs
- Session management
- Cryptographic workflow orchestration

### Additional Backend Libraries

- crypto (Node.js)
- qrcode
- multer
- express-session

---

# Cryptographic Components

## Diffie–Hellman

Used for:

- Public key generation
- Shared secret establishment

Output:

- Shared secret S

---

## HKDF-SHA256

Used for:

- Key derivation

Input:

- Shared secret S

Output:

- 256-bit AES key

---

## HMAC-SHA256

Used for:

- Recipient identity binding
- Watermark token generation

Input:

- Recipient ID
- Shared secret

Output:

- Recipient-specific token

---

## AES-256-CBC

Used for:

- Document encryption
- Document decryption

Features:

- 256-bit symmetric key
- Random IV
- PKCS#7 padding

---

# System Architecture

## Frontend Layer (Next.js)

Responsible for:

- QR Code Display Panel
- Camera Scanner Interface
- Encryption Panel
- Decryption Panel
- Forensic Attribution Panel

Communicates with backend through REST APIs.

---

## Backend Layer (Node.js + Express.js)

Responsible for:

- Key exchange orchestration
- Shared secret management
- HKDF processing
- Watermark embedding
- Encryption and decryption
- Forensic attribution

Provides REST endpoints consumed by the frontend.

---

## Core Modules

### DH Key Exchange Module

Responsibilities:

- Generate parameters
- Generate key pairs
- Compute shared secret
- Validate received public keys

---

### HKDF/AES Module

Responsibilities:

- Derive encryption keys
- Encrypt documents
- Decrypt documents

---

### Watermark Embedder

Responsibilities:

- Generate HMAC token
- Convert token to binary
- Encode binary into zero-width Unicode sequence
- Insert invisible watermark

---

### Watermark Decoder

Responsibilities:

- Detect watermark
- Recover token
- Compare against recipient registry
- Identify responsible recipient

---

# Workflow

## Step 1 – Sender Initiates Exchange

Sender:

- Generates DH parameters
- Computes public value A
- Creates QR code containing DH payload
- Displays QR code

Output:

```
QR(A)
```

---

## Step 2 – Recipient Responds

Recipient:

- Scans sender QR
- Generates private/public key pair
- Computes shared secret
- Creates QR containing public value B

Output:

```
QR(B)
```

---

## Step 3 – Sender Completes Exchange

Sender:

- Scans recipient QR
- Computes shared secret
- Derives AES key using HKDF-SHA256

Output:

```
Shared Secret S
AES Key K
```

---

## Step 4 – Watermark Embedding

Input:

- Plaintext document
- Recipient identity

Process:

- Generate HMAC token
- Convert token to binary
- Encode binary using zero-width Unicode characters
- Insert into document

Output:

```
Watermarked Document
```

---

## Step 5 – Encryption

Input:

- Watermarked document
- AES key

Process:

- Generate random IV
- Encrypt using AES-256-CBC

Output:

```
IV || Ciphertext
```

---

## Step 6 – Decryption

Input:

```
IV || Ciphertext
```

Process:

- Extract IV
- Decrypt ciphertext
- Remove PKCS#7 padding

Output:

```
Recovered Watermarked Plaintext
```

---

## Step 7 – Forensic Attribution

Input:

- Leaked document

Process:

- Extract watermark
- Recover token
- Recompute HMAC values
- Match recipient

Output:

```
Identified Recipient
```

---

# REST API Design

## Key Exchange

### POST /api/dh/initiate

Generate sender public key and QR payload.

### POST /api/dh/complete

Complete key exchange and derive shared secret.

---

## Watermark

### POST /api/watermark/embed

Embed recipient watermark into document.

### POST /api/watermark/decode

Extract and verify watermark.

---

## Encryption

### POST /api/encrypt

Encrypt watermarked document.

### POST /api/decrypt

Decrypt encrypted document.

---

## Attribution

### POST /api/attribution

Identify recipient from leaked document.

---

# Functional Requirements

- Optical Diffie–Hellman key exchange
- Shared secret derivation using HKDF-SHA256
- Recipient-specific watermark embedding
- AES-256-CBC encryption
- AES-256-CBC decryption
- Forensic leak attribution
- Cross-platform QR scanning

---

# Non-Functional Requirements

## Performance

- Key exchange completes within seconds.
- Watermark embedding for small documents completes in under one second.
- Encryption and decryption remain efficient for large files.

## Security

- No network transmission of cryptographic keys.
- No persistent storage of shared secrets.
- Constant-time comparison for verification.
- Tamper-resistant attribution.

## Scalability

- Supports large recipient pools.
- Linear attribution search complexity.

## Usability

- Intuitive user interface.
- Clear workflow separation.
- Status feedback for every phase.

## Reliability

- Error handling for:
  - Invalid QR codes
  - Invalid ciphertext
  - Missing watermark
  - Tampered documents

---

# Testing Strategy

The system should be validated using:

### TC-01

QR Code Generation and Encoding Integrity

### TC-02

QR Code Scanning via Webcam

### TC-03

QR Code Scanning via Mobile Browser

### TC-04

Shared Secret Agreement Validation

### TC-05

Watermark Embedding Invisibility

### TC-06

Watermark Survival Through Encryption-Decryption Cycle

### TC-07

AES-256-CBC Encryption Correctness

### TC-08

AES-256-CBC Decryption Correctness

### TC-09

HKDF Key Derivation Consistency

### TC-10

Forensic Attribution Accuracy

### TC-11

Negative Watermark Detection

### TC-12

Tampered Watermark Detection

---

# Expected Outcomes

The project delivers:

- Air-gapped key exchange using QR codes
- AES-256-CBC document protection
- Invisible recipient-specific watermarking
- Cryptographic forensic attribution
- Cross-platform web application
- Open-source implementation of the complete protocol

---

# Future Enhancements

- Multi-file batch encryption
- Support for PDF watermarking
- Stronger recipient registry management
- Audit logging and attribution reports
- Cloud deployment support
- Advanced attribution analytics

---

# Authors

### Vishva Panchal
RV College of Engineering

### Yashvanth M U
RV College of Engineering

---

# Academic Information

**Course:** Cryptography and Network Security Project

**Department:** Information Science and Engineering

**Institution:** RV College of Engineering, Bengaluru

**Guide:** Chetana R, Assistant Professor

**Academic Year:** 2026–27