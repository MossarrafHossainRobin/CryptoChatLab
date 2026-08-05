import {
  LockKeyhole,
  MessageCircle,
} from "lucide-react";

export default function EmptyConversation() {
  return (
    <div className="flex h-full items-center justify-center bg-white px-6 text-center">
      <div>
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-green-50 text-green-700">
          <MessageCircle size={38} />
        </span>
        <h2 className="mb-0 mt-4 text-xl font-black text-slate-950">
          Your crypto conversations
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
          Select a student and experience how plaintext becomes ciphertext in a
          live Messenger-style conversation.
        </p>
        <span className="mt-4 inline-flex items-center gap-2 rounded-full bg-green-50 px-3 py-2 text-xs font-bold text-green-800">
          <LockKeyhole size={14} />
          Click a lock to view encryption
        </span>
      </div>
    </div>
  );
}
