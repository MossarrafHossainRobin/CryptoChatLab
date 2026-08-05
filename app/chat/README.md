# CryptoChat Messenger Folder

Copy this complete folder to:

```text
app/chat/
```

The code expects these existing project files:

```text
contexts/AuthContext.jsx
lib/firebase.js
```

`useAuth()` should provide:

```js
{
  user,
  loading // or authLoading
}
```

`lib/firebase.js` must export:

```js
export const db = getFirestore(app);
```

## Features

- Messenger-style responsive interface
- Live Firestore messages
- User list and conversation list
- Typing indicator
- Online presence writes
- Sent and seen indicators
- Emoji reactions
- Caesar learning mode
- Vigenère learning mode
- Expandable plaintext → key → ciphertext → decryption panel
- Mobile chat drawer
- Conversation information panel

## Important security note

The Caesar and Vigenère features are educational simulations. They are not secure
end-to-end encryption. The message plaintext is stored in Firestore so both users
can read the live chat.

## Setup

1. Copy `app/chat` into your project.
2. Publish the rules from `FIRESTORE_RULES.txt`.
3. Ensure authenticated users are automatically written to `users/{uid}`.
4. Run:

```bash
rm -rf .next
npm run dev
```

No extra package is required beyond the packages already used by your project:

```text
firebase
lucide-react
next
react
react-dom
```
