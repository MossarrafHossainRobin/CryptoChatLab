# Firebase Setup

Enable Google and Email/Password under Firebase Authentication. Add `localhost` and your Vercel domain to Authorized domains. Create the `(default)` Firestore database.

## Firestore Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() { return request.auth != null; }
    function owner(uid) { return signedIn() && request.auth.uid == uid; }
    function convo(id) { return get(/databases/$(database)/documents/conversations/$(id)).data; }
    function member(id) { return signedIn() && (convo(id).type == 'community' || request.auth.uid in convo(id).participants); }
    match /users/{uid} { allow read: if signedIn(); allow create, update, delete: if owner(uid); }
    match /presence/{uid} { allow read: if signedIn(); allow create, update, delete: if owner(uid); }
    match /userStates/{uid} { allow read, write: if owner(uid); }
    match /challengeProgress/{uid} { allow read, write: if owner(uid); }
    match /conversations/{id} {
      allow create: if signedIn() && (request.resource.data.type == 'community' || request.auth.uid in request.resource.data.participants);
      allow read, update: if signedIn() && (resource.data.type == 'community' || request.auth.uid in resource.data.participants);
      allow delete: if signedIn() && request.auth.uid in resource.data.participants;
      match /messages/{mid} { allow read: if member(id); allow create: if member(id) && (request.resource.data.senderId == request.auth.uid || request.resource.data.senderId == 'crypto-bot'); allow update: if member(id); allow delete: if member(id) && resource.data.senderId == request.auth.uid; }
      match /typing/{uid} { allow read: if member(id); allow write: if member(id) && uid == request.auth.uid; }
    }
    match /{document=**} { allow read, write: if false; }
  }
}
```
