AES Animated Learning Module

Place the extracted `aes` folder at:
app/learn/aes/

Structure:
aes/
├── page.js
├── components/
│   ├── Question.jsx
│   ├── StateGrid.jsx
│   ├── encryption/
│   │   ├── EncryptStep1Architecture.jsx
│   │   ├── EncryptStep2InputState.jsx
│   │   ├── EncryptStep3KeyExpansion.jsx
│   │   ├── EncryptStep4InitialRound.jsx
│   │   ├── EncryptStep5Rounds.jsx
│   │   └── EncryptStep6Final.jsx
│   └── decryption/
│       ├── DecryptStep1Architecture.jsx
│       ├── DecryptStep2CipherState.jsx
│       ├── DecryptStep3InverseRounds.jsx
│       └── DecryptStep4Final.jsx
└── lib/
    └── aesLogic.js

Install:
npm install framer-motion lucide-react

Then:
rm -rf .next
npm run dev

Notes:
- Educational AES-128 implementation for one 128-bit block.
- Text input is converted to UTF-8 and padded with zero bytes or truncated to 16 bytes.
- Decryption accepts a 32-character hexadecimal ciphertext block.
- The module includes key expansion, initial AddRoundKey, rounds 1–9,
  final round, inverse rounds, completion status, smooth transitions,
  and localStorage progress restore.
