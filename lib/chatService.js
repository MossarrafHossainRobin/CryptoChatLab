import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  encryptEducationalMessage,
  normalizeSecretKey,
} from "./cryptoEngine";

export function buildConversationId(firstUid, secondUid) {
  return [firstUid, secondUid].sort().join("__");
}

function profile(user) {
  return {
    uid: user.uid,
    displayName:
      user.displayName ||
      user.name ||
      user.email?.split("@")[0] ||
      "Student",
    email: user.email || "",
    photoURL: user.photoURL || "",
  };
}

export async function ensureConversation(currentUser, otherUser) {
  const conversationId = buildConversationId(
    currentUser.uid,
    otherUser.uid
  );

  await setDoc(
    doc(db, "conversations", conversationId),
    {
      id: conversationId,
      participants: [currentUser.uid, otherUser.uid].sort(),
      participantProfiles: {
        [currentUser.uid]: profile(currentUser),
        [otherUser.uid]: profile(otherUser),
      },
      algorithm: "caesar",
      secretKey: "CRYPTO",
      learningMode: true,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );

  return conversationId;
}

export async function updateConversationCryptoSettings({
  conversationId,
  algorithm,
  secretKey,
}) {
  await updateDoc(doc(db, "conversations", conversationId), {
    algorithm: algorithm === "vigenere" ? "vigenere" : "caesar",
    secretKey: normalizeSecretKey(secretKey),
    learningMode: true,
    updatedAt: serverTimestamp(),
  });
}

export async function sendChatMessage({
  conversationId,
  sender,
  receiver,
  text,
  cryptoConfig,
}) {
  const cleanText = String(text || "").trim();
  if (!cleanText) return;

  const crypto = encryptEducationalMessage(cleanText, cryptoConfig);

  await addDoc(
    collection(db, "conversations", conversationId, "messages"),
    {
      senderId: sender.uid,
      receiverId: receiver.uid,
      text: cleanText,
      ciphertext: crypto.ciphertext,
      crypto,
      type: "text",
      reactions: {},
      seenBy: [sender.uid],
      deliveredTo: [sender.uid],
      createdAt: serverTimestamp(),
    }
  );

  await updateDoc(doc(db, "conversations", conversationId), {
    lastMessage: "Encrypted message",
    lastCiphertext: crypto.ciphertext,
    lastSenderId: sender.uid,
    lastMessageAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function setTypingStatus(conversationId, user, isTyping) {
  if (!conversationId || !user?.uid) return;

  const reference = doc(
    db,
    "conversations",
    conversationId,
    "typing",
    user.uid
  );

  if (!isTyping) {
    try {
      await deleteDoc(reference);
    } catch {}
    return;
  }

  await setDoc(
    reference,
    {
      uid: user.uid,
      displayName:
        user.displayName || user.email?.split("@")[0] || "Student",
      isTyping: true,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

export async function toggleMessageReaction({
  conversationId,
  messageId,
  userId,
  emoji,
  currentReactions = {},
}) {
  const next = { ...currentReactions };
  const users = Array.isArray(next[emoji]) ? [...next[emoji]] : [];

  if (users.includes(userId)) {
    const remaining = users.filter((id) => id !== userId);
    if (remaining.length) next[emoji] = remaining;
    else delete next[emoji];
  } else {
    next[emoji] = [...users, userId];
  }

  await updateDoc(
    doc(db, "conversations", conversationId, "messages", messageId),
    { reactions: next }
  );
}
