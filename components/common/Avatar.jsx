"use client";

import { initials } from "@/lib/conversation";

export default function Avatar({ user, size = "md", online = false, className = "" }) {
  const sizes = { sm: "h-9 w-9 text-xs", md: "h-11 w-11 text-sm", lg: "h-16 w-16 text-lg" };
  return (
    <div className={`relative shrink-0 ${className}`}>
      {user?.photoURL ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={user.photoURL} alt={user.displayName || "User"} className={`${sizes[size]} rounded-full object-cover ring-2 ring-white`} />
      ) : (
        <div className={`${sizes[size]} brand-gradient grid place-items-center rounded-full font-bold text-white ring-2 ring-white`}>
          {initials(user?.displayName || "User")}
        </div>
      )}
      {online && <span className="absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-green-500" />}
    </div>
  );
}
