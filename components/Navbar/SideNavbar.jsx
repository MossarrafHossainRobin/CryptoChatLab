"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import {
  BookOpen,
  ChevronRight,
  Clock3,
  Home,
  KeyRound,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShieldCheck,
  Trophy,
  X,
  Layers,
  Lock,
  Cpu,
  Binary,
  Network,
  Code2,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { learnAlgorithms } from "@/app/learn/data/algorithms";

const SEARCH_HISTORY_KEY = "cipherlab-sidebar-search-history";

const navigationItems = [
  { id: "home", label: "Home", href: "/", icon: Home },
  { id: "learn", label: "Learn", href: "/learn", icon: BookOpen },
  { id: "algorithms", label: "Algorithms", href: "/algorithms", icon: Layers },
  { id: "challenges", label: "Challenges", href: "/challenges", icon: Trophy },
  { id: "settings", label: "Settings", href: "/settings", icon: Settings },
];

// Algorithm categories for quick navigation
const algorithmCategories = [
  { id: "symmetric", label: "Symmetric Ciphers", icon: Lock },
  { id: "asymmetric", label: "Asymmetric Ciphers", icon: KeyRound },
  { id: "hash", label: "Hash Functions", icon: Binary },
  { id: "classical", label: "Classical Ciphers", icon: Code2 },
];

function isRouteActive(pathname, href) {
  if (href === "/") {
    return pathname === "/";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

function BrandLogo({ size = "large" }) {
  const large = size === "large";

  return (
    <span
      className={`
        relative flex shrink-0 items-center justify-center
        rounded-2xl bg-gradient-to-br from-blue-500 via-blue-600 to-blue-700
        text-white shadow-lg shadow-blue-500/30
        ${large ? "h-12 w-12" : "h-11 w-11"}
      `}
    >
      <ShieldCheck size={large ? 25 : 23} strokeWidth={2.3} />
      <span
        className={`
          absolute -bottom-1 -right-1 flex items-center justify-center
          rounded-full bg-white text-blue-700 ring-2 ring-blue-700
          ${large ? "h-[18px] w-[18px]" : "h-4 w-4"}
        `}
      >
        <KeyRound size={large ? 9 : 8} strokeWidth={3} />
      </span>
    </span>
  );
}

function InstantTooltip({ label, children, enabled = true }) {
  const triggerRef = useRef(null);
  const [mounted, setMounted] = useState(false);
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    setMounted(true);
  }, []);

  function updatePosition() {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    setPosition({
      top: rect.top + rect.height / 2,
      left: rect.right + 12,
    });
  }

  function showTooltip() {
    if (!enabled) return;
    updatePosition();
    setVisible(true);
  }

  function hideTooltip() {
    setVisible(false);
  }

  useEffect(() => {
    if (!visible) return undefined;

    function updateTooltipPosition() {
      updatePosition();
    }

    window.addEventListener("resize", updateTooltipPosition);
    window.addEventListener("scroll", updateTooltipPosition, true);

    return () => {
      window.removeEventListener("resize", updateTooltipPosition);
      window.removeEventListener("scroll", updateTooltipPosition, true);
    };
  }, [visible]);

  return (
    <>
      <span
        ref={triggerRef}
        className="block"
        onMouseEnter={showTooltip}
        onMouseLeave={hideTooltip}
        onFocus={showTooltip}
        onBlur={hideTooltip}
      >
        {children}
      </span>

      {mounted && visible && createPortal(
        <span
          role="tooltip"
          style={{
            position: "fixed",
            top: position.top,
            left: position.left,
            transform: "translateY(-50%)",
            zIndex: 99999,
            pointerEvents: "none",
          }}
          className="whitespace-nowrap rounded-lg bg-blue-900 px-3 py-2 text-xs font-semibold text-white shadow-xl"
        >
          {label}
          <span className="absolute -left-1 top-1/2 h-2 w-2 -translate-y-1/2 rotate-45 bg-blue-900" />
        </span>,
        document.body
      )}
    </>
  );
}

export default function SideNavbar({
  collapsed,
  mobileOpen,
  onToggleCollapse,
  onCloseMobile,
}) {
  const pathname = usePathname();
  const router = useRouter();

  const searchContainerRef = useRef(null);
  const searchInputRef = useRef(null);

  const [searchText, setSearchText] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const [activeCategory, setActiveCategory] = useState("all");

  useEffect(() => {
    try {
      const storedSearches = JSON.parse(
        window.localStorage.getItem(SEARCH_HISTORY_KEY) || "[]"
      );
      if (Array.isArray(storedSearches)) {
        setRecentSearches(storedSearches.slice(0, 5));
      }
    } catch {
      setRecentSearches([]);
    }
  }, []);

  useEffect(() => {
    setSearchOpen(false);
    setSearchText("");
  }, [pathname]);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target)) {
        setSearchOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const searchResults = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    if (!query) return [];

    return learnAlgorithms
      .filter((algorithm) => {
        const searchableValue = [
          algorithm.name,
          algorithm.shortName,
          algorithm.category,
          algorithm.level,
          algorithm.summary,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        return searchableValue.includes(query);
      })
      .slice(0, 6);
  }, [searchText]);

  function saveRecentSearch(algorithm) {
    const recentItem = {
      id: algorithm.id,
      name: algorithm.name,
    };

    const updatedSearches = [
      recentItem,
      ...recentSearches.filter((item) => item.id !== algorithm.id),
    ].slice(0, 5);

    setRecentSearches(updatedSearches);
    window.localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updatedSearches));
  }

  function openAlgorithm(algorithm) {
    saveRecentSearch(algorithm);
    setSearchText("");
    setSearchOpen(false);
    router.push(`/learn/${algorithm.id}`);
    onCloseMobile();
  }

  function openRecentSearch(item) {
    setSearchText("");
    setSearchOpen(false);
    router.push(`/learn/${item.id}`);
    onCloseMobile();
  }

  function removeRecentSearch(event, algorithmId) {
    event.preventDefault();
    event.stopPropagation();

    const updatedSearches = recentSearches.filter((item) => item.id !== algorithmId);
    setRecentSearches(updatedSearches);
    window.localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(updatedSearches));
  }

  function handleRecentRemoveKeyDown(event, algorithmId) {
    if (event.key === "Enter" || event.key === " ") {
      removeRecentSearch(event, algorithmId);
    }
  }

  function clearRecentSearches() {
    setRecentSearches([]);
    window.localStorage.removeItem(SEARCH_HISTORY_KEY);
  }

  function handleSearchSubmit(event) {
    event.preventDefault();

    if (searchResults.length > 0) {
      openAlgorithm(searchResults[0]);
      return;
    }

    const query = searchText.trim();
    if (!query) return;

    router.push(`/learn?search=${encodeURIComponent(query)}`);
    setSearchText("");
    setSearchOpen(false);
    onCloseMobile();
  }

  function expandAndFocusSearch() {
    onToggleCollapse();
    window.setTimeout(() => {
      setSearchOpen(true);
      searchInputRef.current?.focus();
    }, 330);
  }

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation overlay"
          className="fixed inset-0 z-40 bg-black/35 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex flex-col overflow-visible
          border-r border-blue-100 bg-white
          shadow-[8px_0_32px_rgba(30,64,175,0.08)]
          transition-[width,transform] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]
          ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          ${collapsed ? "w-[292px] lg:w-[76px]" : "w-[292px]"}
        `}
      >
        {/* Header */}
        <header className="relative flex h-[82px] shrink-0 items-center border-b border-blue-100 bg-white px-4">
          {!collapsed && (
            <Link
              href="/"
              onClick={onCloseMobile}
              aria-label="Go to CipherLab home"
              className="group hidden min-w-0 flex-1 items-center gap-3 text-decoration-none lg:flex"
            >
              <span className="transition-transform duration-200 group-hover:scale-[1.03]">
                <BrandLogo size="large" />
              </span>
              <span className="min-w-0 flex-1 overflow-hidden">
                <span className="block whitespace-nowrap text-[18px] font-black leading-6 tracking-tight text-black">
                  CipherLab
                </span>
                <span className="mt-0.5 block whitespace-nowrap text-[9px] font-bold uppercase leading-4 tracking-[0.07em] text-blue-600">
                  Cryptography Learning Lab
                </span>
              </span>
            </Link>
          )}

          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="ml-2 hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-white text-blue-600 shadow-sm transition-all duration-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 hover:shadow-md active:scale-95 lg:flex"
            >
              <PanelLeftClose size={19} />
            </button>
          )}

          {collapsed && (
            <InstantTooltip label="Expand sidebar">
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Expand sidebar"
                className="absolute left-1/2 top-1/2 hidden h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-2xl border border-blue-600 bg-blue-600 text-white shadow-md shadow-blue-600/20 transition-all duration-200 hover:border-blue-700 hover:bg-blue-700 hover:shadow-lg active:scale-95 lg:flex"
              >
                <PanelLeftOpen size={20} />
              </button>
            </InstantTooltip>
          )}

          <Link
            href="/"
            onClick={onCloseMobile}
            aria-label="Go to CipherLab home"
            className="flex min-w-0 flex-1 items-center gap-3 text-decoration-none lg:hidden"
          >
            <BrandLogo size="small" />
            <span className="min-w-0 flex-1 overflow-hidden">
              <span className="block whitespace-nowrap text-[17px] font-black text-black">
                CipherLab
              </span>
              <span className="block whitespace-nowrap text-[9px] font-bold uppercase tracking-[0.06em] text-blue-600">
                Cryptography Learning Lab
              </span>
            </span>
          </Link>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="ml-3 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-white text-black transition duration-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 lg:hidden"
          >
            <X size={20} />
          </button>
        </header>

        {/* Search */}
        <div ref={searchContainerRef} className="relative shrink-0 px-3 pt-4">
          {collapsed ? (
            <div className="hidden justify-center lg:flex">
              <InstantTooltip label="Search lessons">
                <button
                  type="button"
                  onClick={expandAndFocusSearch}
                  aria-label="Search lessons"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-blue-100 bg-white text-blue-600 transition-all duration-200 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 active:scale-95"
                >
                  <Search size={19} />
                </button>
              </InstantTooltip>
            </div>
          ) : (
            <form
              onSubmit={handleSearchSubmit}
              className="flex h-11 items-center gap-2 rounded-xl border border-blue-100 bg-blue-50/60 px-3 transition-all duration-200 focus-within:border-blue-500 focus-within:bg-white focus-within:shadow-[0_0_0_3px_rgba(37,99,235,0.10)]"
            >
              <Search size={17} className="shrink-0 text-blue-600" />
              <input
                ref={searchInputRef}
                type="search"
                value={searchText}
                onFocus={() => setSearchOpen(true)}
                onChange={(event) => {
                  setSearchText(event.target.value);
                  setSearchOpen(true);
                }}
                placeholder="Search lessons"
                autoComplete="off"
                className="min-w-0 flex-1 border-0 bg-transparent p-0 text-sm font-medium text-black outline-none placeholder:text-black/35 focus:ring-0"
              />
              {searchText && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchText("");
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-0 bg-blue-600 text-white transition hover:bg-blue-700"
                >
                  <X size={13} />
                </button>
              )}
            </form>
          )}

          {!collapsed && searchOpen && (
            <div className="absolute left-3 right-3 top-[calc(100%+8px)] z-[80] max-h-[340px] overflow-y-auto rounded-2xl border border-blue-100 bg-white p-2 shadow-[0_18px_50px_rgba(30,64,175,0.14)]">
              {searchText.trim() ? (
                searchResults.length > 0 ? (
                  <div className="space-y-1">
                    {searchResults.map((algorithm) => (
                      <button
                        key={algorithm.id}
                        type="button"
                        onClick={() => openAlgorithm(algorithm)}
                        className="group flex w-full items-center gap-3 rounded-xl border-0 bg-white px-3 py-2.5 text-left transition hover:bg-blue-50"
                      >
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white">
                          <KeyRound size={15} />
                        </span>
                        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-black">
                          {algorithm.name}
                        </span>
                        <ChevronRight size={15} className="shrink-0 text-blue-400 transition-transform group-hover:translate-x-0.5 group-hover:text-blue-600" />
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="px-4 py-7 text-center">
                    <Search size={22} className="mx-auto text-blue-300" />
                    <p className="mb-0 mt-2 text-sm font-semibold text-black/60">No result</p>
                  </div>
                )
              ) : recentSearches.length > 0 ? (
                <div>
                  <div className="mb-1 flex items-center justify-between px-2 py-1.5">
                    <span className="flex items-center gap-2 text-xs font-bold text-black/60">
                      <Clock3 size={14} className="text-blue-600" />
                      Recent
                    </span>
                    <button
                      type="button"
                      onClick={clearRecentSearches}
                      className="flex h-7 items-center justify-center rounded-lg border border-blue-100 bg-white px-2 text-[10px] font-bold text-blue-600 transition hover:border-blue-600 hover:bg-blue-600 hover:text-white"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="space-y-1">
                    {recentSearches.map((item) => (
                      <div key={item.id} className="group flex items-center gap-2 rounded-xl transition hover:bg-blue-50">
                        <button
                          type="button"
                          onClick={() => openRecentSearch(item)}
                          className="flex min-w-0 flex-1 items-center gap-3 rounded-xl border-0 bg-transparent px-3 py-2.5 text-left"
                        >
                          <Clock3 size={15} className="shrink-0 text-blue-600" />
                          <span className="min-w-0 flex-1 truncate text-sm font-semibold text-black">
                            {item.name}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={(event) => removeRecentSearch(event, item.id)}
                          onKeyDown={(event) => handleRecentRemoveKeyDown(event, item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="mr-2 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-0 bg-transparent text-black/35 transition hover:bg-blue-600 hover:text-white"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="px-4 py-6 text-center">
                  <KeyRound size={22} className="mx-auto text-blue-600" />
                  <p className="mb-0 mt-2 text-sm font-semibold text-black/55">Find a lesson</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className={`min-h-0 flex-1 overflow-x-hidden overflow-y-auto py-4 ${collapsed ? "lg:px-[10px]" : "px-3"}`}>
          <nav className="space-y-1.5">
            {/* Main navigation items */}
            {navigationItems.map((item) => {
              const Icon = item.icon;
              const active = isRouteActive(pathname, item.href);

              const navigationLink = (
                <Link
                  href={item.href}
                  onClick={onCloseMobile}
                  aria-current={active ? "page" : undefined}
                  className={`
                    group relative flex min-h-[48px] items-center rounded-xl text-decoration-none transition-all duration-200
                    ${collapsed ? "lg:mx-auto lg:h-12 lg:w-14 lg:justify-center lg:px-0" : "w-full gap-3 px-3"}
                    ${active ? "bg-gradient-to-r from-blue-50 to-blue-100 text-blue-900" : "text-black/65 hover:bg-blue-50 hover:text-blue-900"}
                  `}
                >
                  {active && (
                    <span className="absolute left-0 h-6 w-1 rounded-r-full bg-gradient-to-b from-blue-500 to-blue-700" />
                  )}
                  <span className={`
                    relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all duration-200
                    ${active ? "bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-sm shadow-blue-500/30" : "bg-white text-blue-600 ring-1 ring-blue-100 group-hover:bg-blue-100"}
                  `}>
                    <Icon size={18} />
                  </span>
                  {!collapsed && (
                    <span className="min-w-0 flex-1 truncate text-sm font-bold">{item.label}</span>
                  )}
                </Link>
              );

              if (collapsed) {
                return (
                  <InstantTooltip key={item.id} label={item.label}>
                    {navigationLink}
                  </InstantTooltip>
                );
              }

              return <div key={item.id}>{navigationLink}</div>;
            })}

            {/* Algorithm categories */}
            {!collapsed && pathname.startsWith("/learn") && (
              <div className="pt-4 mt-4 border-t border-blue-100">
                <span className="px-3 text-[10px] font-black uppercase tracking-wider text-blue-400 mb-2 block">
                  Categories
                </span>
                <div className="space-y-1">
                  {algorithmCategories.map((category) => {
                    const CategoryIcon = category.icon;
                    const isActive = activeCategory === category.id;
                    return (
                      <button
                        key={category.id}
                        onClick={() => setActiveCategory(category.id)}
                        className={`
                          w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-semibold transition-all
                          ${isActive ? "bg-blue-100 text-blue-800" : "text-slate-600 hover:bg-blue-50 hover:text-blue-700"}
                        `}
                      >
                        <CategoryIcon size={16} className={isActive ? "text-blue-600" : "text-slate-400"} />
                        {category.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </nav>
        </div>
      </aside>
    </>
  );
}