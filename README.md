# 🛡️ SecureX — Privacy-First Communication Platform

[![E2EE Security](https://img.shields.io/badge/Security-E2EE%20Zero--Knowledge-10b981?style=for-the-badge&logo=shield)](https://github.com)
[![WebRTC Voice & Video](https://img.shields.io/badge/Calling-WebRTC%20Encrypted-06b6d4?style=for-the-badge&logo=webrtc)](https://github.com)
[![Stack](https://img.shields.io/badge/Stack-Node.js%20%7C%20Express%20%7C%20React--TS%20%7C%20Postgres-6366f1?style=for-the-badge&logo=typescript)](https://github.com)

**SecureX** is a modern, end-to-end encrypted, zero-trust communication platform engineered with security and privacy as first-class priorities. Unlike generic messaging apps, SecureX ensures that private encryption keys and unencrypted payload content **never leave the client device**.

---

## 🏗️ System Architecture

```
                        SECUREX APP
                             │
     ┌───────────────────────┼───────────────────────┐
     │                       │                       │
  Mobile/Web               Backend                 WebRTC SFU
React Native / TS       Node.js / Express         Media Engine
  (Encrypted DB)             │                       │
     │                 ┌─────┴─────┐           ┌─────┴─────┐
 ┌───┴───────────┐     │           │           │           │
E2EE Chat &      E2EE Media PostgreSQL Redis      P2P Mesh    SFU Group
Stories (24h)    (Zero-    (Users, DB, (Sockets,  (1-to-1    Calls
                 Know-      OTP, Queue) Presence,  Voice/    (Multi-party
                 ledge)                 Limits)    Video)     Stream)
```

---

## 🔥 Key Security & Privacy Principles

1. **Zero-Knowledge Backend**: Private keys, unencrypted messages, media, and backups **NEVER** touch the server. The server acts purely as an untrusted ciphertext relay, media blob host, and public key directory.
2. **Cryptographic Device Identities**: Every registered device holds an Identity Key Pair (X25519, Ed25519), Signed Prekey, One-Time Prekeys, and Double Ratchet Session Keys.
3. **Double Ratchet & Forward Secrecy**: Pairwise E2EE channels employ AES-256-GCM + HKDF with per-message key ratcheting.
4. **Instagram-Style 24-Hour Stories**: E2EE encrypted disappearing stories with granular privacy rules (`everyone`, `contacts`, `nobody`).
5. **Zero-Knowledge Encrypted Media**: Files and attachments are encrypted client-side using random 256-bit AES keys prior to upload.
6. **Encrypted WebRTC Calling**: Peer-to-peer DTLS-SRTP encrypted voice and video streaming. Cellular phone calling is completely removed.
7. **Zero-Knowledge Security Logging**: Server logs auth failures, rate limits, and server errors — but **STRICTLY excludes** message plaintexts, private keys, passwords, or payload contents.

---

## 🚀 Features at a Glance

- 📱 **Phone + OTP Authentication**: Phone number verification with 30s resend timer, attempt throttling, and rate limiting.
- 👤 **Username & Profile System**: Discover contacts via `@username` without exposing phone numbers.
- 📸 **Instagram-Style Stories**: 24-hour status stories with views counter and privacy controls.
- 💬 **Rich E2EE Chat**: Text, photos, videos, documents, voice notes, replies, emoji reactions, read receipts (✓ / ✓✓ / 🔵🔵), typing indicators, and disappearing message timers.
- 📞 **Internet Calling**: P2P WebRTC voice and video calls with mute 🔇, speaker 🔊, camera flip, and call history.
- 🛡️ **Security Center & App Lock**: Verified status badges, active device list, and local PIN/Biometric lock.
- 📱 **Multi-Device Session Management**: Device directory and remote session revocation.

---

## 🛠️ Project Structure

```
SecureX/
├── client/                     # React Native / Vite React TypeScript Frontend
│   ├── src/
│   │   ├── components/         # Glassmorphism UI components
│   │   ├── screens/            # Auth, Home, Chat, Calls, Status, Settings
│   │   ├── crypto/             # Cipher, KeyChain, MediaCipher, Vault
│   │   ├── services/           # ApiService, SocketService, WebRTCService
│   │   └── index.css           # Glassmorphism & Cyber Security CSS Theme
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
├── server/                     # Express TypeScript Backend
│   ├── src/
│   │   ├── config/             # DB & Redis connection pools
│   │   ├── controllers/        # Auth, User, Status, Call controllers
│   │   ├── middleware/         # Rate Limiter & Zero-Knowledge Winston Logger
│   │   ├── routes/             # REST endpoints
│   │   └── sockets/            # Socket.io E2EE Relay & WebRTC Signaling
│   ├── package.json
│   └── tsconfig.json
├── database/
│   └── migrations/             # 001_initial_schema.sql (PostgreSQL)
├── docker-compose.yml          # Postgres & Redis Docker Setup
├── package.json                # Monorepo scripts
└── README.md
```

---

## 💻 Quick Start & Setup

### 1. Prerequisites
- Node.js `v18+`
- npm `v9+`
- Docker & Docker Compose (optional for local Postgres & Redis)

### 2. Installation

Clone the repository and install all dependencies:

```bash
git clone https://github.com/YOUR_USERNAME/SecureX.git
cd SecureX

# Install monorepo, server, and client dependencies
npm run install:all
```

### 3. Build Project

```bash
# Build Server & Client TypeScript bundles
cd server && npm run build
cd ../client && npm run build
```

### 4. Running the App

```bash
# Run both Backend & Frontend concurrently from root
npm start
```

- **Backend API & WebSockets**: `http://localhost:5000`
- **Frontend App**: `http://localhost:3001` (or `http://localhost:3000`)

---

## 🛡️ License & Security

Distributed under the MIT License. See `LICENSE` for details.
