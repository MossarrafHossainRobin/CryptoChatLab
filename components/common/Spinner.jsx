export default function Spinner({ label = "Loading" }) {
  return (
    <div className="flex min-h-[180px] flex-col items-center justify-center gap-3 text-black">
      <div className="h-9 w-9 animate-spin rounded-full border-4 border-green-100 border-t-green-600" />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
}
