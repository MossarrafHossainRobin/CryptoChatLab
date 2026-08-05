"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  FlaskConical,
  Home,
  MessageCircle,
  UserRound,
} from "lucide-react";

import { useAuth } from "@/contexts/AuthContext";

const publicItems = [
  {
    id: "home",
    label: "Home",
    href: "/",
    icon: Home,
  },
  {
    id: "learn",
    label: "Learn",
    href: "/learn",
    icon: BookOpen,
  },
  {
    id: "algorithm",
    label: "Lab",
    href: "/algorithm",
    icon: FlaskConical,
  },
];

function activePath(pathname, href) {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function MobileNavbar() {
  const pathname = usePathname();
  const { user } = useAuth();

  if (pathname.startsWith("/login")) {
    return null;
  }

  const items = [
    ...publicItems,
    user
      ? {
          id: "chat",
          label: "Chat",
          href: "/chat",
          icon: MessageCircle,
        }
      : {
          id: "login",
          label: "Login",
          href: "/login",
          icon: UserRound,
        },
    {
      id: "profile",
      label: user ? "Profile" : "Account",
      href: user ? "/profile" : "/login",
      icon: UserRound,
    },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-green-100 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_30px_rgba(0,0,0,0.08)] backdrop-blur-md lg:hidden">
      <div className="grid h-16 grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = activePath(pathname, item.href);

          return (
            <Link
              key={item.id}
              href={item.href}
              className={`flex min-w-0 flex-col items-center justify-center gap-1 text-[10px] font-bold transition ${
                active
                  ? "text-green-700"
                  : "text-black/50 hover:text-green-700"
              }`}
            >
              <div
                className={`flex h-8 w-10 items-center justify-center rounded-xl transition ${
                  active ? "bg-green-100" : ""
                }`}
              >
                <Icon size={20} />
              </div>

              <span className="max-w-full truncate">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}