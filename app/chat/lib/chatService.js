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

export function buildConversationId(
  firstUid,
  secondUid
) {
  if (!firstUid || !secondUid) {
    throw new Error(
      "Both user IDs are required."
    );
  }

  return [firstUid, secondUid]
    .sort()
    .join("__");
}

function buildUserProfile(user) {
  return {
    uid: user.uid,

    displayName:
      user.displayName ||
      user.name ||
      user.email?.split("@")[0] ||
      "Student",

    email:
      user.email || "",

    photoURL:
      user.photoURL ||
      user.photo ||
      "",
  };
}

export async function ensureConversation(
  currentUser,
  otherUser
) {
  if (!currentUser?.uid) {
    throw new Error(
      "Current user is not signed in."
    );
  }

  if (!otherUser?.uid) {
    throw new Error(
      "Selected user is invalid."
    );
  }

  if (
    currentUser.uid ===
    otherUser.uid
  ) {
    throw new Error(
      "You cannot chat with yourself."
    );
  }

  const conversationId =
    buildConversationId(
      currentUser.uid,
      otherUser.uid
    );

  const participants = [
    currentUser.uid,
    otherUser.uid,
  ].sort();

  await setDoc(
    doc(
      db,
      "conversations",
      conversationId
    ),
    {
      id: conversationId,

      participants,

      participantProfiles: {
        [currentUser.uid]:
          buildUserProfile(
            currentUser
          ),

        [otherUser.uid]:
          buildUserProfile(
            otherUser
          ),
      },

      algorithm: "caesar",

      secretKey: "CRYPTO",

      learningMode: true,

      updatedAt:
        serverTimestamp(),
    },
    {
      merge: true,
    }
  );

  return conversationId;
}

export async function updateConversationCryptoSettings({
  conversationId,
  algorithm,
  secretKey,
}) {
  if (!conversationId) {
    throw new Error(
      "Conversation ID is missing."
    );
  }

  const safeAlgorithm =
    algorithm === "vigenere"
      ? "vigenere"
      : "caesar";

  const safeSecretKey =
    normalizeSecretKey(
      secretKey
    );

  await updateDoc(
    doc(
      db,
      "conversations",
      conversationId
    ),
    {
      algorithm:
        safeAlgorithm,

      secretKey:
        safeSecretKey,

      learningMode:
        true,

      updatedAt:
        serverTimestamp(),
    }
  );
}

export async function sendChatMessage({
  conversationId,
  sender,
  receiver,
  text,
  cryptoConfig,
}) {
  const cleanText =
    String(text || "").trim();

  if (!conversationId) {
    throw new Error(
      "Conversation ID is missing."
    );
  }

  if (!sender?.uid) {
    throw new Error(
      "Sender is not signed in."
    );
  }

  if (!receiver?.uid) {
    throw new Error(
      "Receiver is missing."
    );
  }

  if (!cleanText) {
    return;
  }

  const crypto =
    encryptEducationalMessage(
      cleanText,
      cryptoConfig
    );

  await addDoc(
    collection(
      db,
      "conversations",
      conversationId,
      "messages"
    ),
    {
      senderId:
        sender.uid,

      receiverId:
        receiver.uid,

      text:
        cleanText,

      ciphertext:
        crypto.ciphertext,

      crypto,

      type:
        "text",

      reactions: {},

      seenBy: [
        sender.uid,
      ],

      deliveredTo: [
        sender.uid,
      ],

      editedAt:
        null,

      deletedForEveryone:
        false,

      createdAt:
        serverTimestamp(),
    }
  );

  await updateDoc(
    doc(
      db,
      "conversations",
      conversationId
    ),
    {
      lastMessage:
        "Encrypted message",

      lastCiphertext:
        crypto.ciphertext,

      lastSenderId:
        sender.uid,

      lastMessageAt:
        serverTimestamp(),

      updatedAt:
        serverTimestamp(),

      algorithm:
        crypto.algorithm,

      learningMode:
        true,
    }
  );
}

export async function setTypingStatus(
  conversationId,
  user,
  isTyping
) {
  if (
    !conversationId ||
    !user?.uid
  ) {
    return;
  }

  const typingReference =
    doc(
      db,
      "conversations",
      conversationId,
      "typing",
      user.uid
    );

  if (!isTyping) {
    try {
      await deleteDoc(
        typingReference
      );
    } catch (error) {
      if (
        error?.code !==
        "not-found"
      ) {
        console.error(
          "[typing delete failed]",
          error
        );
      }
    }

    return;
  }

  await setDoc(
    typingReference,
    {
      uid:
        user.uid,

      displayName:
        user.displayName ||
        user.name ||
        user.email?.split("@")[0] ||
        "Student",

      isTyping:
        true,

      updatedAt:
        serverTimestamp(),
    },
    {
      merge:
        true,
    }
  );
}

export async function setPresence(
  user,
  state = "online"
) {
  if (!user?.uid) {
    return;
  }

  await setDoc(
    doc(
      db,
      "presence",
      user.uid
    ),
    {
      uid:
        user.uid,

      state,

      displayName:
        user.displayName ||
        user.name ||
        user.email?.split("@")[0] ||
        "Student",

      email:
        user.email || "",

      photoURL:
        user.photoURL ||
        user.photo ||
        "",

      lastActiveAt:
        serverTimestamp(),

      updatedAt:
        serverTimestamp(),
    },
    {
      merge:
        true,
    }
  );
}

export async function toggleMessageReaction({
  conversationId,
  messageId,
  userId,
  emoji,
  currentReactions = {},
}) {
  if (
    !conversationId ||
    !messageId ||
    !userId ||
    !emoji
  ) {
    return;
  }

  const nextReactions = {
    ...currentReactions,
  };

  const currentUsers =
    Array.isArray(
      nextReactions[emoji]
    )
      ? [
          ...nextReactions[
            emoji
          ],
        ]
      : [];

  if (
    currentUsers.includes(
      userId
    )
  ) {
    const remainingUsers =
      currentUsers.filter(
        (id) =>
          id !== userId
      );

    if (
      remainingUsers.length
    ) {
      nextReactions[
        emoji
      ] = remainingUsers;
    } else {
      delete nextReactions[
        emoji
      ];
    }
  } else {
    nextReactions[
      emoji
    ] = [
      ...currentUsers,
      userId,
    ];
  }

  await updateDoc(
    doc(
      db,
      "conversations",
      conversationId,
      "messages",
      messageId
    ),
    {
      reactions:
        nextReactions,
    }
  );
}