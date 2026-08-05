import { getDisplayName, getInitials } from "../lib/format";

export default function Avatar({
  user,
  size = "h-11 w-11",
  showOnline = false,
}) {
  return (
    <span className={`relative flex shrink-0 ${size}`}>
      {user?.photoURL ? (
        <img
          src={user.photoURL}
          alt={getDisplayName(user)}
          referrerPolicy="no-referrer"
          className="h-full w-full rounded-full object-cover"
        />
      ) : (
        <span className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-green-600 to-green-800 text-xs font-black text-white">
          {getInitials(user)}
        </span>
      )}

      {showOnline && (
        <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-green-500" />
      )}
    </span>
  );
}
