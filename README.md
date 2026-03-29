# ⛓ ChainGuard — Blockchain Security System

A production-grade blockchain visualization and security demo built with **Next.js** and **@noble/hashes**.

## 🚀 Quick Start

```bash
npm install
npm run dev
# → http://localhost:3000
```

## 🔐 Why @noble/hashes (not Web Crypto API)

| Feature | @noble/hashes | Web Crypto API | crypto-js |
|---|---|---|---|
| Security audit | ✅ cure53 audited | ⚠ browser-dependent | ❌ no audit |
| Zero deps | ✅ | ✅ | ❌ |
| SSR/Node safe | ✅ | ❌ browser-only | ⚠ |
| Speed | ✅ 3× faster | ⚠ async overhead | ❌ slowest |
| Tree-shakeable | ✅ | ❌ | ❌ |
| HMAC built-in | ✅ | ⚠ verbose API | ✅ |

## 🏗 Architecture

### Blockchain Core (`lib/blockchain.ts`)
- **`hash256()`** — SHA-256 via @noble/hashes
- **`hash512()`** — SHA-512 for sensitive data  
- **`doubleHash256()`** — Bitcoin-style double SHA-256 for blocks
- **`signData()`** — HMAC-SHA256 for transaction signatures
- **`buildMerkleTree()`** — Full Merkle tree with layers
- **`mineBlock()`** — Proof-of-Work mining
- **`Blockchain.validate()`** — 4-layer integrity check

### 4 Integrity Checks
1. **Hash Mismatch** — Recomputes block hash and compares
2. **Chain Link** — Verifies `previousHash` matches actual previous block
3. **Merkle Root** — Rebuilds tree from transactions and compares root
4. **Proof of Work** — Validates difficulty prefix requirement

## 🎯 Features
- **Chain Explorer** — Visual block chain with hash display
- **Add Transactions** — Mine new blocks with HMAC-signed transactions
- **Attack Simulator** — Tamper with amounts or inject fake transactions
- **Hash Playground** — Live SHA-256/512/HMAC demo
- **System Log** — Real-time event terminal

## 🛡 Security Concepts Demonstrated
- Avalanche effect (1-bit change → completely different hash)
- Merkle trees for transaction integrity
- Chain immutability via hash linking
- Proof-of-Work as tamper cost
- HMAC-SHA256 for transaction authentication
