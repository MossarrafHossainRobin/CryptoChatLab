"use client";

import {
  addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query,
  serverTimestamp, setDoc, updateDoc, where
} from "firebase/firestore";
import { db } from "@/lib/firebase";

const ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export const getName = (u) =>
  u?.displayName || u?.name || u?.email?.split("@")[0] || "Student";

export const getInitials = (u) =>
  getName(u).split(/\s+/).slice(0, 2).map((x) => x[0]?.toUpperCase()).join("");

export const formatTime = (v) => {
  if (!v) return "";
  const d = typeof v?.toDate === "function" ? v.toDate() : new Date(v);
  return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
};

const cleanKey = (v) =>
  String(v || "CRYPTO").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 24) || "CRYPTO";

const shiftFromKey = (key) =>
  [...cleanKey(key)].reduce((sum, c) => sum + c.charCodeAt(0), 0) % 26 || 3;

const caesar = (text, shift) =>
  String(text).split("").map((c) => {
    const upper = c.toUpperCase();
    const i = ABC.indexOf(upper);
    if (i < 0) return c;
    const out = ABC[(i + shift + 26) % 26];
    return c === upper ? out : out.toLowerCase();
  }).join("");

const vigenere = (text, secret, decrypt = false) => {
  const key = cleanKey(secret).replace(/[^A-Z]/g, "") || "CRYPTO";
  let k = 0;
  return String(text).split("").map((c) => {
    const upper = c.toUpperCase();
    const i = ABC.indexOf(upper);
    if (i < 0) return c;
    const s = ABC.indexOf(key[k++ % key.length]);
    const out = ABC[(i + (decrypt ? -s : s) + 26) % 26];
    return c === upper ? out : out.toLowerCase();
  }).join("");
};

export const encryptText = (text, algorithm, secret) =>
  algorithm === "vigenere"
    ? vigenere(text, secret)
    : caesar(text, shiftFromKey(secret));

export const decryptText = (text, algorithm, secret) =>
  algorithm === "vigenere"
    ? vigenere(text, secret, true)
    : caesar(text, -shiftFromKey(secret));

export const conversationIdFor = (a, b) => [a, b].sort().join("__");

export const subscribeUsers = (uid, cb, err) =>
  onSnapshot(collection(db, "users"), (s) =>
    cb(s.docs.map((d) => ({ uid: d.id, ...d.data() })).filter((u) => u.uid !== uid)),
    err
  );

export const subscribeConversations = (uid, cb, err) =>
  onSnapshot(
    query(collection(db, "conversations"), where("participants", "array-contains", uid)),
    (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    err
  );

export const subscribeConversation = (id, cb, err) =>
  id ? onSnapshot(doc(db, "conversations", id), (s) =>
    cb(s.exists() ? { id: s.id, ...s.data() } : null), err) : () => {};

export const subscribeMessages = (id, cb, err) =>
  id ? onSnapshot(
    query(collection(db, "conversations", id, "messages"), orderBy("createdAt", "asc")),
    (s) => cb(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    err
  ) : () => {};

export const subscribeTyping = (id, uid, cb) =>
  id ? onSnapshot(collection(db, "conversations", id, "typing"), (s) =>
    cb(s.docs.map((d) => d.data()).filter((x) => x.uid !== uid && x.isTyping))
  ) : () => {};

export async function ensureConversation(me, other) {
  const id = conversationIdFor(me.uid, other.uid);
  await setDoc(doc(db, "conversations", id), {
    id,
    participants: [me.uid, other.uid].sort(),
    participantProfiles: {
      [me.uid]: { uid: me.uid, displayName: getName(me), email: me.email || "", photoURL: me.photoURL || "" },
      [other.uid]: { uid: other.uid, displayName: getName(other), email: other.email || "", photoURL: other.photoURL || "" }
    },
    algorithm: "caesar",
    secretKey: "CRYPTO",
    updatedAt: serverTimestamp()
  }, { merge: true });
  return id;
}

export async function saveSettings(id, algorithm, secretKey) {
  await updateDoc(doc(db, "conversations", id), {
    algorithm: algorithm === "vigenere" ? "vigenere" : "caesar",
    secretKey: cleanKey(secretKey),
    updatedAt: serverTimestamp()
  });
}

export async function sendMessage({ id, sender, receiver, text, algorithm, secretKey }) {
  const clean = text.trim();
  if (!clean) return;
  const ciphertext = encryptText(clean, algorithm, secretKey);

  await addDoc(collection(db, "conversations", id, "messages"), {
    senderId: sender.uid,
    receiverId: receiver.uid,
    text: clean,
    ciphertext,
    algorithm,
    createdAt: serverTimestamp()
  });

  await updateDoc(doc(db, "conversations", id), {
    lastMessage: "Encrypted message",
    lastCiphertext: ciphertext,
    lastMessageAt: serverTimestamp(),
    updatedAt: serverTimestamp()
  });
}

export async function setTyping(id, user, active) {
  if (!id || !user?.uid) return;
  const ref = doc(db, "conversations", id, "typing", user.uid);
  if (!active) {
    try { await deleteDoc(ref); } catch {}
    return;
  }
  await setDoc(ref, {
    uid: user.uid,
    displayName: getName(user),
    isTyping: true,
    updatedAt: serverTimestamp()
  }, { merge: true });
}
