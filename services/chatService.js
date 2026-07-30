import {
  addDoc, arrayUnion, collection, doc, getDoc, serverTimestamp, setDoc, updateDoc
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { askCryptoBot, runCrypto } from "@/lib/api";
import { BOT_ID } from "@/lib/constants";
import { directConversationId } from "@/lib/conversation";

function profile(user) {
  return { displayName: user.displayName || user.email?.split("@")[0] || "Learner", photoURL: user.photoURL || "", email: user.email || "" };
}

export async function createDirectConversation(currentUser, otherUser) {
  const id = directConversationId(currentUser.uid, otherUser.uid);
  const ref = doc(db, "conversations", id);

  // Do not read the deterministic document before creating it.
  // Secure Firestore rules reject reads for a document that does not exist yet.
  // setDoc(..., { merge: true }) works for both first creation and later opens.
  await setDoc(ref, {
    type: "direct",
    participants: [currentUser.uid, otherUser.uid],
    participantProfiles: {
      [currentUser.uid]: profile(currentUser),
      [otherUser.uid]: profile(otherUser)
    },
    updatedAt: serverTimestamp(),
    seenBy: arrayUnion(currentUser.uid)
  }, { merge: true });

  return id;
}

export async function createCommunityConversation(currentUser) {
  const id = "community-main";
  const ref = doc(db, "conversations", id);

  await setDoc(ref, {
    type: "community",
    title: "CryptoChat Community",
    description: "Shared encrypted learning room",
    updatedAt: serverTimestamp(),
    seenBy: arrayUnion(currentUser.uid)
  }, { merge: true });

  return id;
}

export async function createBotConversation(currentUser) {
  const bot = { uid: BOT_ID, displayName: "CryptoBot", photoURL: "", email: "tutor@cryptochat.local" };
  const id = await createDirectConversation(currentUser, bot);
  const messagesRef = collection(db, "conversations", id, "messages");
  const conversation = await getDoc(doc(db, "conversations", id));
  if (!conversation.data()?.botWelcomed) {
    await addDoc(messagesRef, {
      senderId: BOT_ID,
      createdBy: currentUser.uid,
      type: "text",
      text: "Welcome! Choose an algorithm, send a sample, and I will explain the sender → attacker → receiver journey.",
      createdAt: serverTimestamp(),
      seenBy: [currentUser.uid]
    });
    await updateDoc(doc(db, "conversations", id), { botWelcomed: true, updatedAt: serverTimestamp() });
  }
  return id;
}

export async function sendChatMessage({ conversationId, currentUser, text, algorithm, key, encrypt, replyTo }) {
  let payload = { text, type: "text", algorithm: null, cryptoMeta: null };
  let localCrypto = null;
  if (encrypt) {
    localCrypto = await runCrypto({ algorithm, operation: "encrypt", text, key, params: {} });
    const safeMeta = { ...(localCrypto.metadata || {}) };
    delete safeMeta.private_key_pem;
    payload = { text: localCrypto.output, type: "encrypted", algorithm, cryptoMeta: safeMeta };
  }
  const message = {
    senderId: currentUser.uid,
    createdBy: currentUser.uid,
    ...payload,
    replyTo: replyTo ? { id: replyTo.id, senderId: replyTo.senderId, preview: String(replyTo.text || "").slice(0, 120) } : null,
    reactions: {},
    seenBy: [currentUser.uid],
    createdAt: serverTimestamp()
  };
  const sent = await addDoc(collection(db, "conversations", conversationId, "messages"), message);
  await updateDoc(doc(db, "conversations", conversationId), {
    lastMessage: encrypt ? `🔐 ${algorithm.toUpperCase()} encrypted message` : text.slice(0, 120),
    lastMessageType: payload.type,
    lastSenderId: currentUser.uid,
    updatedAt: serverTimestamp(),
    seenBy: [currentUser.uid]
  });
  return { id: sent.id, localCrypto };
}

export async function sendBotReply({ conversationId, currentUser, userText, algorithm, key, encrypt }) {
  const response = await askCryptoBot({
    message: userText,
    algorithm,
    key,
    mode: encrypt ? "encrypt" : "explain",
    params: {}
  });
  const botMeta = response.crypto?.metadata ? { ...response.crypto.metadata } : null;
  if (botMeta) delete botMeta.private_key_pem;
  await addDoc(collection(db, "conversations", conversationId, "messages"), {
    senderId: BOT_ID,
    createdBy: currentUser.uid,
    type: response.crypto ? "bot_crypto" : "text",
    text: response.reply,
    cryptoOutput: response.crypto?.output || null,
    algorithm: response.crypto?.algorithm || algorithm,
    cryptoMeta: botMeta,
    suggestions: response.suggestions || [],
    seenBy: [],
    createdAt: serverTimestamp()
  });
  await updateDoc(doc(db, "conversations", conversationId), {
    lastMessage: response.reply.slice(0, 120),
    lastMessageType: "bot",
    lastSenderId: BOT_ID,
    updatedAt: serverTimestamp(),
    seenBy: []
  });
  return response;
}

export async function markConversationSeen(conversationId, uid, messages = []) {
  if (!conversationId || !uid) return;
  await updateDoc(doc(db, "conversations", conversationId), { seenBy: arrayUnion(uid) }).catch(() => {});
  const unseen = messages.filter((message) => message.senderId !== uid && !(message.seenBy || []).includes(uid)).slice(-20);
  await Promise.all(unseen.map((message) => updateDoc(doc(db, "conversations", conversationId, "messages", message.id), { seenBy: arrayUnion(uid) }).catch(() => {})));
}

export async function reactToMessage(conversationId, message, uid, emoji) {
  const reactions = { ...(message.reactions || {}) };
  const list = new Set(reactions[emoji] || []);
  if (list.has(uid)) list.delete(uid); else list.add(uid);
  reactions[emoji] = [...list];
  if (!reactions[emoji].length) delete reactions[emoji];
  await updateDoc(doc(db, "conversations", conversationId, "messages", message.id), { reactions });
}
