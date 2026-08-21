"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { logoutUser } from "@/lib/firebase";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import {
  ShieldCheck,
  BookOpen,
  Trophy,
  LogIn,
  LogOut,
  User,
  ChevronDown,
  Settings,
  Home,
  MessageCircle,
} from "lucide-react";

const navItems = [
  { label: "Home", href: "/", icon: Home },
  { label: "Learn", href: "/learn", icon: BookOpen },
  { label: "Chat", href: "/chat", icon: MessageCircle },
  { label: "Challenges", href: "/challenges", icon: Trophy },
  { label: "Settings", href: "/settings", icon: Settings },
];

function isRouteActive(pathname, href) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function BrandLogo({ collapsed, onToggle }) {
  return (
    <button
      onClick={onToggle}
      className="brand-toggle d-flex align-items-center gap-2 text-decoration-none border-0 bg-transparent p-0"
      style={{ cursor: "pointer" }}
      aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
    >
      <span
        className="brand-icon d-flex align-items-center justify-content-center rounded-3 text-white"
        style={{
          width: collapsed ? 40 : 44,
          height: collapsed ? 40 : 44,
          background: "linear-gradient(135deg, #2563eb, #1e40af)",
          boxShadow: "0 4px 12px rgba(37, 99, 235, 0.4)",
          transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
      >
        <ShieldCheck size={collapsed ? 24 : 26} />
      </span>
      {!collapsed && (
        <span
          className="brand-text text-dark fw-bold"
          style={{
            fontSize: "1.5rem",
            fontFamily: "'Brush Script MT', 'Dancing Script', cursive",
            letterSpacing: "0.5px",
            transition: "opacity 0.3s ease",
          }}
        >
          CipherLab
        </span>
      )}
    </button>
  );
}

export default function NavbarLayout({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userPoints, setUserPoints] = useState(0);
  const profileRef = useRef(null);

  // Determine if current route is chat page
  const isChatRoute = pathname.startsWith("/chat");

  // Automatically collapse sidebar on chat page
  useEffect(() => {
    if (isChatRoute) {
      setCollapsed(true);
    }
  }, [isChatRoute]);

  // Live listener for user points
  useEffect(() => {
    if (!user) {
      setUserPoints(0);
      return;
    }
    const stateRef = doc(db, "userStates", user.uid);
    const unsubscribe = onSnapshot(stateRef, (snap) => {
      if (snap.exists()) {
        setUserPoints(snap.data().points || 0);
      } else {
        setUserPoints(0);
      }
    }, (error) => {
      console.error("Error listening to progress:", error);
    });
    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    function handleClickOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await logoutUser();
      setProfileOpen(false);
      router.push("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <div className="app-wrapper min-vh-100 p-3 p-md-4" style={{ background: "#f0f2f5" }}>
      {/* Mobile Top Navbar */}
      <nav className="navbar navbar-light bg-white border-bottom d-lg-none fixed-top rounded-bottom-4 shadow-sm">
        <div className="container-fluid">
          <BrandLogo collapsed={false} onToggle={() => {}} />
          <button
            className="navbar-toggler"
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className={`collapse navbar-collapse ${mobileOpen ? "show" : ""}`}>
            <div className="d-flex flex-column gap-2 mt-2 pb-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isRouteActive(pathname, item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`d-flex align-items-center gap-2 px-3 py-2 rounded-3 text-decoration-none ${
                      active ? "bg-primary bg-opacity-10 text-primary fw-semibold" : "text-dark"
                    }`}
                    onClick={() => setMobileOpen(false)}
                  >
                    <Icon size={20} />
                    {item.label}
                    {active && <span className="ms-auto badge bg-primary rounded-pill"></span>}
                  </Link>
                );
              })}
              {!loading && user && (
                <div className="d-flex align-items-center gap-2 px-3 py-2 text-dark">
                  <i className="bi bi-star-fill text-warning"></i>
                  <span className="fw-semibold">{userPoints} Points</span>
                </div>
              )}
              {!loading && !user ? (
                <Link href="/login" className="btn btn-primary mt-2" onClick={() => setMobileOpen(false)}>
                  Sign In
                </Link>
              ) : !loading && user ? (
                <button className="btn btn-light mt-2" onClick={handleLogout}>
                  Sign Out
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </nav>

      {/* Main flex container */}
      <div className="d-flex gap-3 align-items-stretch">
        {/* Desktop Sidebar */}
        <aside
          className={`
            d-none d-lg-flex flex-column position-sticky top-0 bg-white shadow-lg
            transition-all duration-300
            ${collapsed ? "sidebar-collapsed" : "sidebar-expanded"}
          `}
          style={{
            height: "calc(100vh - 2rem)",
            borderRadius: "1.5rem",
            boxShadow: "0 20px 40px rgba(0,0,0,0.08), 0 6px 12px rgba(0,0,0,0.05)",
          }}
        >
          <div className="d-flex align-items-center p-3 border-bottom">
            <BrandLogo collapsed={collapsed} onToggle={() => setCollapsed(!collapsed)} />
          </div>

          <nav className="p-2 flex-grow-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`d-flex align-items-center gap-3 px-3 py-2 rounded-3 mb-1 text-decoration-none transition-all ${
                    active
                      ? "bg-primary bg-opacity-10 text-primary fw-semibold"
                      : "text-dark hover-bg-light"
                  } ${collapsed ? "justify-content-center" : ""}`}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon size={20} />
                  {!collapsed && <span>{item.label}</span>}
                  {active && !collapsed && <span className="ms-auto dot-indicator"></span>}
                </Link>
              );
            })}
          </nav>

          <div className="p-3 border-top">
            {!loading && user && (
              <div className={`d-flex align-items-center gap-2 mb-3 ${collapsed ? "justify-content-center" : ""}`}>
                <i className="bi bi-star-fill text-warning"></i>
                {!collapsed && <span className="fw-semibold">{userPoints} Points</span>}
              </div>
            )}
            {!loading && !user ? (
              <Link
                href="/login"
                className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2 rounded-pill"
              >
                <LogIn size={18} />
                {!collapsed && "Sign In"}
              </Link>
            ) : !loading && user ? (
              <div className="position-relative" ref={profileRef}>
                <button
                  className="btn btn-light w-100 d-flex align-items-center gap-2 rounded-pill"
                  onClick={() => setProfileOpen(!profileOpen)}
                >
                  <img
                    src={user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || "User")}`}
                    alt={user.displayName}
                    className="rounded-circle"
                    width="34"
                    height="34"
                    style={{ objectFit: "cover" }}
                  />
                  {!collapsed && <span className="text-truncate fw-semibold">{user.displayName}</span>}
                  <ChevronDown size={16} className="ms-auto" />
                </button>
                {profileOpen && (
                  <div
                    className="dropdown-menu show position-absolute bottom-100 start-0 shadow border-0 rounded-3 p-2"
                    style={{ minWidth: "200px" }}
                  >
                    <Link href="/profile" className="dropdown-item rounded-3 d-flex align-items-center gap-2" onClick={() => setProfileOpen(false)}>
                      <User size={16} /> Profile
                    </Link>
                    <Link href="/settings" className="dropdown-item rounded-3 d-flex align-items-center gap-2" onClick={() => setProfileOpen(false)}>
                      <Settings size={16} /> Settings
                    </Link>
                    <div className="dropdown-divider" />
                    <button className="dropdown-item rounded-3 d-flex align-items-center gap-2 text-danger" onClick={handleLogout}>
                      <LogOut size={16} /> Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </aside>

        {/* Main content area */}
        <main
          className="flex-grow-1 bg-white shadow-sm rounded-4 overflow-hidden min-width-0"
          style={{ boxShadow: "0 10px 30px rgba(0,0,0,0.05)" }}
        >
          {children}
        </main>
      </div>

      <style jsx>{`
        .sidebar-expanded {
          width: 280px;
          flex-shrink: 0;
        }
        .sidebar-collapsed {
          width: 84px;
          flex-shrink: 0;
        }
        .hover-bg-light:hover {
          background: #f0f2f5;
        }
        .brand-toggle:hover .brand-icon {
          transform: scale(1.05);
          box-shadow: 0 6px 16px rgba(37, 99, 235, 0.55);
        }
        .brand-toggle:active .brand-icon {
          transform: scale(0.95);
        }
        .brand-text {
          opacity: 1;
        }
        .dot-indicator {
          width: 8px;
          height: 8px;
          background: #2563eb;
          border-radius: 50%;
          flex-shrink: 0;
        }
        @media (max-width: 991.98px) {
          .app-wrapper {
            padding-top: 72px;
          }
          .d-flex.gap-3 {
            flex-direction: column;
          }
          .sidebar-desktop {
            display: none !important;
          }
          main {
            border-radius: 1rem !important;
          }
        }
      `}</style>
    </div>
  );
}