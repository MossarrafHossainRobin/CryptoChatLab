export default function TypingIndicator({ users }) {
  if (!users?.length) return null;

  return (
    <div className="flex items-center gap-2 px-4 pb-2 text-xs text-slate-500">
      <span className="flex items-center gap-1 rounded-full bg-[#e4e6eb] px-3 py-2">
        {[0, 1, 2].map((item) => (
          <span
            key={item}
            className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-500"
            style={{ animationDelay: `${item * 120}ms` }}
          />
        ))}
      </span>
      <span>{users[0]?.displayName || "Student"} is typing...</span>
    </div>
  );
}
