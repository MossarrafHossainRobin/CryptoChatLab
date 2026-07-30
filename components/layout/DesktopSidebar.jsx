"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, LogIn, LogOut, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { NAV_ITEMS } from "@/lib/constants";
import IconMap from "@/components/layout/IconMap";
import Avatar from "@/components/common/Avatar";
import { useAuth } from "@/contexts/AuthContext";

export default function DesktopSidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setCollapsed(localStorage.getItem("cryptochat.sidebar.collapsed") === "1");
  }, []);

  const toggle = () => setCollapsed((value) => {
    const next = !value;
    localStorage.setItem("cryptochat.sidebar.collapsed", next ? "1" : "0");
    return next;
  });

  return (
    <aside className={`sidebar-shell hidden h-dvh shrink-0 flex-col border-r bg-white lg:flex ${collapsed ? "w-[84px]" : "w-[250px]"}`}>
      <div className="flex h-16 items-center justify-between border-b px-4">
        <Link href="/" className="flex min-w-0 items-center gap-3 no-underline">
          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-green-700 text-white"><ShieldCheck size={21} /></div>
          {!collapsed && <div className="min-w-0"><div className="truncate font-black text-black">CryptoChat</div><div className="text-xs text-green-700">Learning Lab</div></div>}
        </Link>
        {!collapsed && <button className="icon-button" onClick={toggle} aria-label="Collapse sidebar"><ChevronLeft size={18}/></button>}
      </div>
      {collapsed && <button className="mx-auto mt-3 icon-button" onClick={toggle} aria-label="Expand sidebar"><ChevronRight size={18}/></button>}
      <nav className="panel-scroll flex flex-1 flex-col gap-2 p-3">
        {NAV_ITEMS.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return <Link key={item.href} href={item.href} title={collapsed ? item.label : undefined} className={`sidebar-link ${active ? "active" : ""} ${collapsed ? "justify-center" : ""}`}>
            <IconMap name={item.icon} size={20}/>{!collapsed && <span>{item.label}</span>}
          </Link>;
        })}
      </nav>
      <div className="border-t p-3">
        {user ? <>
          {!collapsed && <div className="mb-2 flex items-center gap-3 rounded-xl bg-green-50 p-3"><Avatar user={user} size="sm" online/><div className="min-w-0"><div className="truncate text-sm font-bold text-black">{user.displayName || "Learner"}</div><div className="truncate text-xs text-green-800">{user.email}</div></div></div>}
          <button onClick={logout} className={`sidebar-link w-full ${collapsed ? "justify-center" : ""}`}><LogOut size={20}/>{!collapsed && <span>Log out</span>}</button>
        </> : <Link href="/login" className={`sidebar-link active ${collapsed ? "justify-center" : ""}`}><LogIn size={20}/>{!collapsed && <span>Log in</span>}</Link>}
      </div>
    </aside>
  );
}
