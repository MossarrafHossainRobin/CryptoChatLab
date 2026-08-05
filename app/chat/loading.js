export default function ChatLoading() {
  return (
    <div className="flex min-h-[calc(100vh-1px)] items-center justify-center bg-[#f0f2f5]">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-100 border-t-green-700" />
    </div>
  );
}
