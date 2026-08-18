Main problems fixed
===================

1. Wrong hook import in ChatFeature:
   WRONG:
   import useConversation from "../hooks/useConversations";

   FIXED:
   import useConversation from "../hooks/useConversation";

   The wrong import could create another conversations collection listener with a conversation ID string.

2. useChatUsers no longer listens to the entire users collection in real time.
   It now uses one getDocs() request with limit(100).

3. AuthContext no longer calls initializeUserWorkspace from:
   - onAuthStateChanged
   - login
   - register
   - Google login

   It now initializes once per signed-in user.

4. Presence writes are deduplicated and throttled to one write per state per 60 seconds.

5. All onSnapshot listeners explicitly unsubscribe in cleanup.

6. ensureConversation first checks whether the conversation already exists.
   It no longer writes updatedAt every time the user clicks an existing conversation.

Important
=========

You still need to review these files because they may create additional listeners:
- app/chat/hooks/useConversations.js
- ChatWindow.jsx
- message listener hooks
- typing listener hooks

Every onSnapshot must return unsubscribe from useEffect cleanup.
Message queries should use limit(50).
Typing should be debounced or moved to Realtime Database.

After replacing:
rm -rf .next
npm run dev

If quota is already exhausted, code changes cannot immediately restore the quota.
Close all open app tabs and wait for quota reset or enable billing.
