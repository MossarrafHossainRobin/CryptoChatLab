# Firestore Rules

Create the `(default)` Firestore database, then paste and publish these rules:

```text
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function signedIn() { return request.auth != null; }
    function owner(uid) { return signedIn() && request.auth.uid == uid; }
    function directParticipant(conversationId) {
      return signedIn() && request.auth.uid in get(/databases/$(database)/documents/conversations/$(conversationId)).data.participants;
    }
    match /users/{uid} {
      allow read: if signedIn();
      allow create, update, delete: if owner(uid);
    }
    match /presence/{uid} {
      allow read: if signedIn();
      allow create, update, delete: if owner(uid);
    }
    match /userStates/{uid} { allow read, write: if owner(uid); }
    match /challengeProgress/{uid} { allow read, write: if owner(uid); }
    match /conversations/{conversationId} {
      allow read: if signedIn() && (resource.data.type == 'community' || request.auth.uid in resource.data.participants);
      allow create: if signedIn() && (request.resource.data.type == 'community' || (request.resource.data.participants is list && request.auth.uid in request.resource.data.participants));
      allow update: if signedIn() && (resource.data.type == 'community' || request.auth.uid in resource.data.participants);
      allow delete: if signedIn() && (resource.data.createdBy == request.auth.uid || request.auth.uid in resource.data.participants);
      match /messages/{messageId} {
        allow read: if signedIn() && (get(/databases/$(database)/documents/conversations/$(conversationId)).data.type == 'community' || directParticipant(conversationId));
        allow create: if signedIn() && request.resource.data.senderId == request.auth.uid && (get(/databases/$(database)/documents/conversations/$(conversationId)).data.type == 'community' || directParticipant(conversationId));
        allow update, delete: if signedIn() && resource.data.senderId == request.auth.uid;
      }
    }
    match /typing/{typingId} {
      allow read: if signedIn();
      allow create, update: if signedIn() && request.resource.data.userId == request.auth.uid;
      allow delete: if signedIn() && resource.data.userId == request.auth.uid;
    }
    match /{document=**} { allow read, write: if false; }
  }
}
```
