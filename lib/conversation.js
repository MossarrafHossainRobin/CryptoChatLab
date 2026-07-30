import { BOT_ID } from "@/lib/constants";

export function directConversationId(uidA, uidB) {
  return [uidA, uidB].sort().join("__");
}

export function otherParticipant(conversation, currentUid) {
  const profileEntries = Object.entries(conversation?.participantProfiles || {});
  const found = profileEntries.find(([uid]) => uid !== currentUid);
  if (found) return { uid: found[0], ...found[1] };
  if (conversation?.participants?.includes(BOT_ID)) {
    return { uid: BOT_ID, displayName: "CryptoBot", photoURL: "", role: "AI Tutor" };
  }
  return { uid: "unknown", displayName: "Unknown learner", photoURL: "" };
}

export function initials(name = "User") {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}
