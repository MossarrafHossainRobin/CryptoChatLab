# CryptoChat Learning Platform

A component-based Next.js 16 educational cryptography website using JavaScript, Firebase Authentication and Cloud Firestore.

## Main architecture

- `app/algorithm/<algorithm>/page.js` — independent route UI
- `app/algorithm/<algorithm>/engine.js` — algorithm-specific execution boundary
- `app/algorithm/<algorithm>/config.js` — lesson metadata
- `components/algorithm/AlgorithmSimulator.jsx` — reusable simulation shell
- `lib/crypto/` — tested pure JavaScript calculations
- `components/chat/` — Messenger-style real-time UI
- `lib/firebase.js` — the only Firebase initialization file

## Public access

Home, Learn and all algorithm simulations are public. Login is required for real-time chat, challenges and saved progress.

## Run

```bash
npm install
npm run dev
```

Create the `(default)` Firestore database once in Firebase Console and enable Email/Password and Google Authentication. Publish the production rules from `SETUP.md`.
