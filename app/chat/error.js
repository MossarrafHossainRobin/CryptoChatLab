"use client";

export default function ChatError({ error, reset }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f0f2f5] p-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 text-center shadow-sm ring-1 ring-black/5">
        <h2 className="text-xl font-black text-slate-950">Chat could not load</h2>
        <p className="mt-2 text-sm text-slate-500">
          {error?.message || "Please check Firebase setup and Firestore rules."}
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-5 rounded-xl bg-green-700 px-5 py-3 text-sm font-bold text-white hover:bg-green-800"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
