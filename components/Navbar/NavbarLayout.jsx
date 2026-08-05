"use client";

import { Menu } from "lucide-react";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useState,
} from "react";

import SideNavbar from "@/components/Navbar/SideNavbar";

const SIDEBAR_STORAGE_KEY =
  "cryptochat-sidebar-collapsed";

const fullscreenRoutes = [
  "/login",
  "/register",
  "/forgot-password",
];

function isFullscreenRoute(pathname) {
  return fullscreenRoutes.some(
    (route) =>
      pathname === route ||
      pathname.startsWith(`${route}/`)
  );
}

export default function NavbarLayout({
  children,
}) {
  const pathname = usePathname();

  const [
    sidebarCollapsed,
    setSidebarCollapsed,
  ] = useState(false);

  const [
    mobileSidebarOpen,
    setMobileSidebarOpen,
  ] = useState(false);

  const [layoutReady, setLayoutReady] =
    useState(false);

  const hideNavigation =
    isFullscreenRoute(pathname);

  useEffect(() => {
    const savedValue =
      window.localStorage.getItem(
        SIDEBAR_STORAGE_KEY
      );

    setSidebarCollapsed(
      savedValue === "true"
    );

    setLayoutReady(true);
  }, []);

  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (mobileSidebarOpen) {
      document.body.style.overflow =
        "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileSidebarOpen]);

  function toggleSidebar() {
    setSidebarCollapsed(
      (currentValue) => {
        const nextValue =
          !currentValue;

        window.localStorage.setItem(
          SIDEBAR_STORAGE_KEY,
          String(nextValue)
        );

        return nextValue;
      }
    );
  }

  if (hideNavigation) {
    return (
      <div className="min-vh-100 bg-white">
        {children}
      </div>
    );
  }

  return (
    <div
      className={`
        min-vh-100
        bg-white
        text-black
        transition-opacity
        duration-200

        ${
          layoutReady
            ? "opacity-100"
            : "opacity-0"
        }
      `}
    >
      <SideNavbar
        collapsed={sidebarCollapsed}
        mobileOpen={mobileSidebarOpen}
        onToggleCollapse={toggleSidebar}
        onCloseMobile={() =>
          setMobileSidebarOpen(false)
        }
      />

      {!mobileSidebarOpen && (
        <button
          type="button"
          onClick={() =>
            setMobileSidebarOpen(true)
          }
          aria-label="Open navigation"
          className="
            fixed
            left-4
            top-4
            z-30
            flex
            h-11
            w-11
            items-center
            justify-center
            rounded-2xl
            border
            border-green-100
            bg-white
            text-green-700
            shadow-lg
            transition
            hover:border-green-300
            hover:bg-green-50
            lg:hidden
          "
        >
          <Menu size={21} />
        </button>
      )}

      <main
        className={`
          min-vh-100
          min-w-0
          overflow-x-hidden
          bg-white
          transition-[margin-left]
          duration-300
          ease-[cubic-bezier(0.4,0,0.2,1)]

          ${
            sidebarCollapsed
              ? "lg:ml-[84px]"
              : "lg:ml-[292px]"
          }
        `}
      >
        {children}
      </main>
    </div>
  );
}