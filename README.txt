Replace the matching files inside app/chat.

Remove:
app/chat/components/AlgorithmSelector.jsx

Main changes:
- phone/video/+ image/mic buttons removed
- only emoji and send remain
- secret key and algorithm moved to conversation info
- ciphertext shown first
- decrypt button uses shared conversation key
- rounded responsive Messenger layout

Educational warning:
The plaintext and key still exist in Firestore. This is not real E2EE.
