export default function EmptyState({ icon, title, description, action }) {
  return (
    <div className="flex h-full min-h-[320px] flex-col items-center justify-center px-6 text-center">
      <div className="mb-4 grid h-16 w-16 place-items-center rounded-3xl bg-green-50 text-green-600">{icon}</div>
      <h2 className="text-xl font-bold text-black">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-6 text-black">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
