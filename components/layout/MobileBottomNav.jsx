"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/lib/constants";
import IconMap from "@/components/layout/IconMap";

export default function MobileBottomNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-green-100 bg-white/95 px-2 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
      <div className="grid h-[72px] grid-cols-5">
        {NAV_ITEMS.map((item) => {
          const active = pathname.startsWith(item.href);
          return <Link key={item.href} href={item.href} className={`flex flex-col items-center justify-center gap-1 no-underline ${active ? "text-green-600" : "text-black"}`}>
            <span className={`grid h-9 w-12 place-items-center rounded-2xl ${active ? "bg-green-50" : ""}`}><IconMap name={item.icon} size={21} /></span>
            <span className="text-[11px] font-semibold">{item.label}</span>
          </Link>;
        })}
      </div>
    </nav>
  );
}
