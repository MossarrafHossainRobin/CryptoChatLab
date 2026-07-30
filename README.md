# CryptoChat Lab — Next.js + Firebase Lib-Only

This version uses:

- Next.js App Router
- JavaScript cryptography logic
- Firebase Authentication
- Cloud Firestore
- One Firebase integration file only: `lib/firebase.js`
- No Python backend
- No Docker
- No `firebase.json`
- No Firestore rules or indexes files
- No environment file requirement

## Run

```bash
npm install
npm run dev
```

## One unavoidable Firebase Console step

A web application cannot create the top-level Cloud Firestore database. Create it once:

1. Firebase Console → project `cryptochatlab`
2. Firestore Database → Create database
3. Keep Database ID as `(default)`
4. Select a region
5. Create

After that, the application automatically creates documents in these collections when a user signs in:

- `users`
- `presence`
- `userStates`
- `conversations`
- `messages`
- `typing`

Firestore collections do not need to be created manually. They appear automatically after the first successful document write.

## Authentication

Enable these providers once in Firebase Console:

- Google
- Email/Password

Also add `localhost` and your deployed domain to Authorized domains.
