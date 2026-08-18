"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import {
  Bell,
  BookOpen,
  ChevronRight,
  Clock3,
  Home,
  KeyRound,
  LogIn,
  LogOut,
  MessageCircle,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings,
  ShieldCheck,
  Trophy,
  UserRound,
  X,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useAuth } from "@/contexts/AuthContext";
import { learnAlgorithms } from "@/app/learn/data/algorithms";

const SEARCH_HISTORY_KEY =
  "cipherlab-sidebar-search-history";

const navigationItems = [
  {
    id: "home",
    label: "Home",
    href: "/",
    icon: Home,
    protected: false,
  },
  {
    id: "learn",
    label: "Learn",
    href: "/learn",
    icon: BookOpen,
    protected: false,
  },
  {
    id: "chat",
    label: "Chat",
    href: "/chat",
    icon: MessageCircle,
    protected: true,
  },
  {
    id: "challenges",
    label: "Challenges",
    href: "/challenges",
    icon: Trophy,
    protected: false,
  },
  {
    id: "notifications",
    label: "Notifications",
    href: "/notifications",
    icon: Bell,
    protected: true,
    badge: true,
  },
  {
    id: "settings",
    label: "Settings",
    href: "/settings",
    icon: Settings,
    protected: true,
  },
];

function isRouteActive(pathname, href) {
  if (href === "/") {
    return pathname === "/";
  }

  return (
    pathname === href ||
    pathname.startsWith(`${href}/`)
  );
}

function getDisplayName(user) {
  return (
    user?.displayName ||
    user?.email?.split("@")[0] ||
    "Student"
  );
}

function getInitials(user) {
  return getDisplayName(user)
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) =>
      part.charAt(0).toUpperCase()
    )
    .join("");
}

function BrandLogo({
  size = "large",
}) {
  const large = size === "large";

  return (
    <span
      className={`
        relative
        flex
        shrink-0
        items-center
        justify-center
        rounded-2xl
        bg-gradient-to-br
        from-blue-500
        to-blue-700
        text-white
        shadow-md
        shadow-blue-500/20

        ${
          large
            ? "h-12 w-12"
            : "h-11 w-11"
        }
      `}
    >
      <ShieldCheck
        size={large ? 25 : 23}
        strokeWidth={2.3}
      />

      <span
        className={`
          absolute
          -bottom-1
          -right-1
          flex
          items-center
          justify-center
          rounded-full
          bg-white
          text-blue-700
          ring-2
          ring-blue-700

          ${
            large
              ? "h-[18px] w-[18px]"
              : "h-4 w-4"
          }
        `}
      >
        <KeyRound
          size={large ? 9 : 8}
          strokeWidth={3}
        />
      </span>
    </span>
  );
}

function UserAvatar({ user }) {
  if (user?.photoURL) {
    return (
      <img
        src={user.photoURL}
        alt={getDisplayName(user)}
        referrerPolicy="no-referrer"
        className="
          h-10
          w-10
          shrink-0
          rounded-xl
          border
          border-blue-100
          object-cover
          shadow-sm
        "
      />
    );
  }

  return (
    <span
      className="
        flex
        h-10
        w-10
        shrink-0
        items-center
        justify-center
        rounded-xl
        bg-blue-600
        text-xs
        font-black
        text-white
        shadow-sm
      "
    >
      {getInitials(user)}
    </span>
  );
}

function InstantTooltip({
  label,
  children,
  enabled = true,
}) {
  const triggerRef = useRef(null);

  const [mounted, setMounted] =
    useState(false);

  const [visible, setVisible] =
    useState(false);

  const [position, setPosition] =
    useState({
      top: 0,
      left: 0,
    });

  useEffect(() => {
    setMounted(true);
  }, []);

  function updatePosition() {
    if (!triggerRef.current) {
      return;
    }

    const rect =
      triggerRef.current.getBoundingClientRect();

    setPosition({
      top: rect.top + rect.height / 2,
      left: rect.right + 12,
    });
  }

  function showTooltip() {
    if (!enabled) {
      return;
    }

    updatePosition();
    setVisible(true);
  }

  function hideTooltip() {
    setVisible(false);
  }

  useEffect(() => {
    if (!visible) {
      return undefined;
    }

    function updateTooltipPosition() {
      updatePosition();
    }

    window.addEventListener(
      "resize",
      updateTooltipPosition
    );

    window.addEventListener(
      "scroll",
      updateTooltipPosition,
      true
    );

    return () => {
      window.removeEventListener(
        "resize",
        updateTooltipPosition
      );

      window.removeEventListener(
        "scroll",
        updateTooltipPosition,
        true
      );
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

      {mounted &&
        visible &&
        createPortal(
          <span
            role="tooltip"
            style={{
              position: "fixed",
              top: position.top,
              left: position.left,
              transform:
                "translateY(-50%)",
              zIndex: 99999,
              pointerEvents: "none",
            }}
            className="
              whitespace-nowrap
              rounded-lg
              bg-blue-900
              px-3
              py-2
              text-xs
              font-semibold
              text-white
              shadow-xl
            "
          >
            {label}

            <span
              className="
                absolute
                -left-1
                top-1/2
                h-2
                w-2
                -translate-y-1/2
                rotate-45
                bg-blue-900
              "
            />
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

  const {
    user,
    logout,
    loading,
    authLoading,
  } = useAuth();

  const isAuthLoading =
    loading ?? authLoading ?? false;

  const searchContainerRef =
    useRef(null);

  const accountContainerRef =
    useRef(null);

  const searchInputRef =
    useRef(null);

  const [searchText, setSearchText] =
    useState("");

  const [searchOpen, setSearchOpen] =
    useState(false);

  const [accountOpen, setAccountOpen] =
    useState(false);

  const [recentSearches, setRecentSearches] =
    useState([]);

  // Hide sidebar on chat page
  const isChatPage = pathname === "/chat" || pathname.startsWith("/chat/");

  useEffect(() => {
    try {
      const storedSearches = JSON.parse(
        window.localStorage.getItem(
          SEARCH_HISTORY_KEY
        ) || "[]"
      );

      if (Array.isArray(storedSearches)) {
        setRecentSearches(
          storedSearches.slice(0, 5)
        );
      }
    } catch {
      setRecentSearches([]);
    }
  }, []);

  useEffect(() => {
    setSearchOpen(false);
    setAccountOpen(false);
    setSearchText("");
  }, [pathname]);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(
          event.target
        )
      ) {
        setSearchOpen(false);
      }

      if (
        accountContainerRef.current &&
        !accountContainerRef.current.contains(
          event.target
        )
      ) {
        setAccountOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleOutsideClick
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick
      );
    };
  }, []);

  const searchResults = useMemo(() => {
    const query = searchText
      .trim()
      .toLowerCase();

    if (!query) {
      return [];
    }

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

  function getNavigationHref(item) {
    if (item.protected && !user) {
      return `/login?redirect=${encodeURIComponent(
        item.href
      )}`;
    }

    return item.href;
  }

  function saveRecentSearch(algorithm) {
    const recentItem = {
      id: algorithm.id,
      name: algorithm.name,
    };

    const updatedSearches = [
      recentItem,
      ...recentSearches.filter(
        (item) =>
          item.id !== algorithm.id
      ),
    ].slice(0, 5);

    setRecentSearches(updatedSearches);

    window.localStorage.setItem(
      SEARCH_HISTORY_KEY,
      JSON.stringify(updatedSearches)
    );
  }

  function openAlgorithm(algorithm) {
    saveRecentSearch(algorithm);

    setSearchText("");
    setSearchOpen(false);

    router.push(
      `/learn/${algorithm.id}`
    );

    onCloseMobile();
  }

  function openRecentSearch(item) {
    setSearchText("");
    setSearchOpen(false);

    router.push(`/learn/${item.id}`);

    onCloseMobile();
  }

  function removeRecentSearch(
    event,
    algorithmId
  ) {
    event.preventDefault();
    event.stopPropagation();

    const updatedSearches =
      recentSearches.filter(
        (item) =>
          item.id !== algorithmId
      );

    setRecentSearches(updatedSearches);

    window.localStorage.setItem(
      SEARCH_HISTORY_KEY,
      JSON.stringify(updatedSearches)
    );
  }

  function handleRecentRemoveKeyDown(
    event,
    algorithmId
  ) {
    if (
      event.key === "Enter" ||
      event.key === " "
    ) {
      removeRecentSearch(
        event,
        algorithmId
      );
    }
  }

  function clearRecentSearches() {
    setRecentSearches([]);

    window.localStorage.removeItem(
      SEARCH_HISTORY_KEY
    );
  }

  function handleSearchSubmit(event) {
    event.preventDefault();

    if (searchResults.length > 0) {
      openAlgorithm(searchResults[0]);
      return;
    }

    const query = searchText.trim();

    if (!query) {
      return;
    }

    router.push(
      `/learn?search=${encodeURIComponent(
        query
      )}`
    );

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

  function openCollapsedAccount() {
    onToggleCollapse();

    window.setTimeout(() => {
      setAccountOpen(true);
    }, 330);
  }

  async function handleLogout() {
    try {
      await logout();

      setAccountOpen(false);
      onCloseMobile();
      router.push("/");
    } catch (error) {
      console.error(
        "Logout failed:",
        error
      );
    }
  }

  // Don't render sidebar on chat page
  if (isChatPage) {
    return null;
  }

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation overlay"
          className="
            fixed
            inset-0
            z-40
            bg-black/35
            backdrop-blur-sm
            lg:hidden
          "
        />
      )}

      <aside
        className={`
          fixed
          inset-y-0
          left-0
          z-50
          flex
          flex-col
          overflow-visible
          border-r
          border-blue-100
          bg-white
          shadow-[8px_0_32px_rgba(30,64,175,0.08)]
          transition-[width,transform]
          duration-300
          ease-[cubic-bezier(0.4,0,0.2,1)]

          ${
            mobileOpen
              ? "translate-x-0"
              : "-translate-x-full lg:translate-x-0"
          }

          ${
            collapsed
              ? "w-[292px] lg:w-[84px]"
              : "w-[292px]"
          }
        `}
      >
        {/* Header */}

        <header
          className="
            relative
            flex
            h-[82px]
            shrink-0
            items-center
            border-b
            border-blue-100
            bg-white
            px-4
          "
        >
          {/* Desktop expanded brand */}

          {!collapsed && (
            <Link
              href="/"
              onClick={onCloseMobile}
              aria-label="Go to CipherLab home"
              className="
                group
                hidden
                min-w-0
                flex-1
                items-center
                gap-3
                text-decoration-none
                lg:flex
              "
            >
              <span
                className="
                  transition-transform
                  duration-200
                  group-hover:scale-[1.03]
                "
              >
                <BrandLogo size="large" />
              </span>

              <span className="min-w-0 flex-1 overflow-hidden">
                <span
                  className="
                    block
                    whitespace-nowrap
                    text-[18px]
                    font-black
                    leading-6
                    tracking-tight
                    text-black
                  "
                >
                  CipherLab
                </span>

                <span
                  className="
                    mt-0.5
                    block
                    whitespace-nowrap
                    text-[9px]
                    font-bold
                    uppercase
                    leading-4
                    tracking-[0.07em]
                    text-blue-600
                  "
                >
                  Cryptography Learning Lab
                </span>
              </span>
            </Link>
          )}

          {/* Desktop collapse button */}

          {!collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="
                ml-2
                hidden
                h-10
                w-10
                shrink-0
                items-center
                justify-center
                rounded-xl
                border
                border-blue-100
                bg-white
                text-blue-600
                shadow-sm
                transition-all
                duration-200
                hover:border-blue-300
                hover:bg-blue-50
                hover:text-blue-700
                hover:shadow-md
                active:scale-95
                lg:flex
              "
            >
              <PanelLeftClose size={19} />
            </button>
          )}

          {/* Desktop collapsed expand button */}

          {collapsed && (
            <InstantTooltip label="Expand sidebar">
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Expand sidebar"
                className="
                  absolute
                  left-1/2
                  top-1/2
                  hidden
                  h-11
                  w-11
                  -translate-x-1/2
                  -translate-y-1/2
                  items-center
                  justify-center
                  rounded-2xl
                  border
                  border-blue-600
                  bg-blue-600
                  text-white
                  shadow-md
                  shadow-blue-600/20
                  transition-all
                  duration-200
                  hover:border-blue-700
                  hover:bg-blue-700
                  hover:shadow-lg
                  active:scale-95
                  lg:flex
                "
              >
                <PanelLeftOpen size={20} />
              </button>
            </InstantTooltip>
          )}

          {/* Mobile brand */}

          <Link
            href="/"
            onClick={onCloseMobile}
            aria-label="Go to CipherLab home"
            className="
              flex
              min-w-0
              flex-1
              items-center
              gap-3
              text-decoration-none
              lg:hidden
            "
          >
            <BrandLogo size="small" />

            <span className="min-w-0 flex-1 overflow-hidden">
              <span className="block whitespace-nowrap text-[17px] font-black text-black">
                CipherLab
              </span>

              <span
                className="
                  block
                  whitespace-nowrap
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-[0.06em]
                  text-blue-600
                "
              >
                Cryptography Learning Lab
              </span>
            </span>
          </Link>

          {/* Mobile close */}

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="
              ml-3
              flex
              h-10
              w-10
              shrink-0
              items-center
              justify-center
              rounded-xl
              border
              border-blue-100
              bg-white
              text-black
              transition
              duration-200
              hover:border-blue-300
              hover:bg-blue-50
              hover:text-blue-700
              lg:hidden
            "
          >
            <X size={20} />
          </button>
        </header>

        {/* Search */}

        <div
          ref={searchContainerRef}
          className="relative shrink-0 px-3 pt-4"
        >
          {collapsed ? (
            <div className="hidden justify-center lg:flex">
              <InstantTooltip label="Search lessons">
                <button
                  type="button"
                  onClick={expandAndFocusSearch}
                  aria-label="Search lessons"
                  className="
                    flex
                    h-11
                    w-11
                    items-center
                    justify-center
                    rounded-xl
                    border
                    border-blue-100
                    bg-white
                    text-blue-600
                    transition-all
                    duration-200
                    hover:border-blue-300
                    hover:bg-blue-50
                    hover:text-blue-700
                    active:scale-95
                  "
                >
                  <Search size={19} />
                </button>
              </InstantTooltip>
            </div>
          ) : (
            <form
              onSubmit={handleSearchSubmit}
              className="
                flex
                h-11
                items-center
                gap-2
                rounded-xl
                border
                border-blue-100
                bg-blue-50/60
                px-3
                transition-all
                duration-200
                focus-within:border-blue-500
                focus-within:bg-white
                focus-within:shadow-[0_0_0_3px_rgba(37,99,235,0.10)]
              "
            >
              <Search
                size={17}
                className="shrink-0 text-blue-600"
              />

              <input
                ref={searchInputRef}
                type="search"
                value={searchText}
                onFocus={() =>
                  setSearchOpen(true)
                }
                onChange={(event) => {
                  setSearchText(
                    event.target.value
                  );

                  setSearchOpen(true);
                }}
                placeholder="Search lessons"
                autoComplete="off"
                className="
                  min-w-0
                  flex-1
                  border-0
                  bg-transparent
                  p-0
                  text-sm
                  font-medium
                  text-black
                  outline-none
                  placeholder:text-black/35
                  focus:ring-0
                "
              />

              {searchText && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchText("");
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="
                    flex
                    h-7
                    w-7
                    shrink-0
                    items-center
                    justify-center
                    rounded-full
                    border-0
                    bg-blue-600
                    text-white
                    transition
                    hover:bg-blue-700
                  "
                >
                  <X size={13} />
                </button>
              )}
            </form>
          )}

          {!collapsed &&
            searchOpen && (
              <div
                className="
                  absolute
                  left-3
                  right-3
                  top-[calc(100%+8px)]
                  z-[80]
                  max-h-[340px]
                  overflow-y-auto
                  rounded-2xl
                  border
                  border-blue-100
                  bg-white
                  p-2
                  shadow-[0_18px_50px_rgba(30,64,175,0.14)]
                "
              >
                {searchText.trim() ? (
                  searchResults.length > 0 ? (
                    <div className="space-y-1">
                      {searchResults.map(
                        (algorithm) => (
                          <button
                            key={algorithm.id}
                            type="button"
                            onClick={() =>
                              openAlgorithm(
                                algorithm
                              )
                            }
                            className="
                              group
                              flex
                              w-full
                              items-center
                              gap-3
                              rounded-xl
                              border-0
                              bg-white
                              px-3
                              py-2.5
                              text-left
                              transition
                              hover:bg-blue-50
                            "
                          >
                            <span
                              className="
                                flex
                                h-8
                                w-8
                                shrink-0
                                items-center
                                justify-center
                                rounded-lg
                                bg-blue-100
                                text-blue-600
                                transition
                                group-hover:bg-blue-600
                                group-hover:text-white
                              "
                            >
                              <KeyRound size={15} />
                            </span>

                            <span className="min-w-0 flex-1 truncate text-sm font-semibold text-black">
                              {algorithm.name}
                            </span>

                            <ChevronRight
                              size={15}
                              className="
                                shrink-0
                                text-blue-400
                                transition-transform
                                group-hover:translate-x-0.5
                                group-hover:text-blue-600
                              "
                            />
                          </button>
                        )
                      )}
                    </div>
                  ) : (
                    <div className="px-4 py-7 text-center">
                      <Search
                        size={22}
                        className="mx-auto text-blue-300"
                      />

                      <p className="mb-0 mt-2 text-sm font-semibold text-black/60">
                        No result
                      </p>
                    </div>
                  )
                ) : recentSearches.length >
                  0 ? (
                  <div>
                    <div className="mb-1 flex items-center justify-between px-2 py-1.5">
                      <span className="flex items-center gap-2 text-xs font-bold text-black/60">
                        <Clock3
                          size={14}
                          className="text-blue-600"
                        />
                        Recent
                      </span>

                      <button
                        type="button"
                        onClick={
                          clearRecentSearches
                        }
                        className="
                          flex
                          h-7
                          items-center
                          justify-center
                          rounded-lg
                          border
                          border-blue-100
                          bg-white
                          px-2
                          text-[10px]
                          font-bold
                          text-blue-600
                          transition
                          hover:border-blue-600
                          hover:bg-blue-600
                          hover:text-white
                        "
                      >
                        Clear
                      </button>
                    </div>

                    <div className="space-y-1">
                      {recentSearches.map(
                        (item) => (
                          <div
                            key={item.id}
                            className="
                              group
                              flex
                              items-center
                              gap-2
                              rounded-xl
                              transition
                              hover:bg-blue-50
                            "
                          >
                            <button
                              type="button"
                              onClick={() =>
                                openRecentSearch(
                                  item
                                )
                              }
                              className="
                                flex
                                min-w-0
                                flex-1
                                items-center
                                gap-3
                                rounded-xl
                                border-0
                                bg-transparent
                                px-3
                                py-2.5
                                text-left
                              "
                            >
                              <Clock3
                                size={15}
                                className="shrink-0 text-blue-600"
                              />

                              <span className="min-w-0 flex-1 truncate text-sm font-semibold text-black">
                                {item.name}
                              </span>
                            </button>

                            <button
                              type="button"
                              onClick={(event) =>
                                removeRecentSearch(
                                  event,
                                  item.id
                                )
                              }
                              onKeyDown={(event) =>
                                handleRecentRemoveKeyDown(
                                  event,
                                  item.id
                                )
                              }
                              aria-label={`Remove ${item.name}`}
                              className="
                                mr-2
                                flex
                                h-7
                                w-7
                                shrink-0
                                items-center
                                justify-center
                                rounded-full
                                border-0
                                bg-transparent
                                text-black/35
                                transition
                                hover:bg-blue-600
                                hover:text-white
                              "
                            >
                              <X size={13} />
                            </button>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="px-4 py-6 text-center">
                    <KeyRound
                      size={22}
                      className="mx-auto text-blue-600"
                    />

                    <p className="mb-0 mt-2 text-sm font-semibold text-black/55">
                      Find a lesson
                    </p>
                  </div>
                )}
              </div>
            )}
        </div>

        {/* Navigation */}

        <div
          className={`
            min-h-0
            flex-1
            overflow-x-hidden
            overflow-y-auto
            py-4

            ${
              collapsed
                ? "lg:px-[14px]"
                : "px-3"
            }
          `}
        >
          <nav className="space-y-1.5">
            {navigationItems.map(
              (item) => {
                const Icon = item.icon;

                const active =
                  isRouteActive(
                    pathname,
                    item.href
                  );

                const guestProtected =
                  item.protected && !user;

                const navigationLink = (
                  <Link
                    href={getNavigationHref(
                      item
                    )}
                    onClick={onCloseMobile}
                    aria-current={
                      active
                        ? "page"
                        : undefined
                    }
                    className={`
                      group
                      relative
                      flex
                      min-h-[48px]
                      items-center
                      rounded-xl
                      text-decoration-none
                      transition-all
                      duration-200

                      ${
                        collapsed
                          ? "lg:mx-auto lg:h-12 lg:w-14 lg:justify-center lg:px-0"
                          : "w-full gap-3 px-3"
                      }

                      ${
                        active
                          ? "bg-blue-50 text-blue-900"
                          : "text-black/65 hover:bg-blue-50 hover:text-blue-900"
                      }
                    `}
                  >
                    {active && (
                      <span
                        className="
                          absolute
                          left-0
                          h-6
                          w-1
                          rounded-r-full
                          bg-blue-600
                        "
                      />
                    )}

                    <span
                      className={`
                        relative
                        flex
                        h-9
                        w-9
                        shrink-0
                        items-center
                        justify-center
                        rounded-xl
                        transition-all
                        duration-200

                        ${
                          active
                            ? "bg-blue-600 text-white shadow-sm shadow-blue-600/20"
                            : "bg-white text-blue-600 ring-1 ring-blue-100 group-hover:bg-blue-100"
                        }
                      `}
                    >
                      <Icon size={18} />

                      {item.badge && user && (
                        <span
                          className="
                            absolute
                            right-0.5
                            top-0.5
                            h-2
                            w-2
                            rounded-full
                            bg-blue-500
                            ring-2
                            ring-white
                          "
                        />
                      )}
                    </span>

                    {!collapsed && (
                      <>
                        <span className="min-w-0 flex-1 truncate text-sm font-bold">
                          {item.label}
                        </span>

                        {guestProtected && (
                          <span className="text-[10px] font-bold text-black/30">
                            Login
                          </span>
                        )}
                      </>
                    )}
                  </Link>
                );

                if (collapsed) {
                  return (
                    <InstantTooltip
                      key={item.id}
                      label={
                        guestProtected
                          ? `${item.label} · Login required`
                          : item.label
                      }
                    >
                      {navigationLink}
                    </InstantTooltip>
                  );
                }

                return (
                  <div key={item.id}>
                    {navigationLink}
                  </div>
                );
              }
            )}
          </nav>
        </div>

        {/* Account */}

        <footer
          ref={accountContainerRef}
          className="
            relative
            shrink-0
            border-t
            border-blue-100
            bg-white
            p-3
          "
        >
          {!isAuthLoading && user ? (
            collapsed ? (
              <div className="hidden justify-center lg:flex">
                <InstantTooltip
                  label={getDisplayName(user)}
                >
                  <button
                    type="button"
                    onClick={openCollapsedAccount}
                    className="
                      flex
                      h-12
                      w-14
                      items-center
                      justify-center
                      rounded-xl
                      border-0
                      bg-blue-50
                      p-1
                      transition
                      hover:bg-blue-100
                    "
                    aria-label="Open profile menu"
                  >
                    <UserAvatar user={user} />
                  </button>
                </InstantTooltip>
              </div>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setAccountOpen(
                      (current) => !current
                    )
                  }
                  aria-expanded={accountOpen}
                  aria-label="Open profile menu"
                  className="
                    flex
                    w-full
                    items-center
                    gap-3
                    rounded-xl
                    border
                    border-blue-100
                    bg-blue-50/60
                    p-2.5
                    text-left
                    transition-all
                    duration-200
                    hover:border-blue-300
                    hover:bg-white
                    hover:shadow-sm
                  "
                >
                  <UserAvatar user={user} />

                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-black text-black">
                      {getDisplayName(user)}
                    </span>

                    <span className="flex items-center gap-1.5 text-[11px] font-semibold text-blue-600">
                      <span className="h-2 w-2 rounded-full bg-blue-500" />
                      Student
                    </span>
                  </span>

                  <ChevronRight
                    size={16}
                    className={`
                      text-blue-600
                      transition-transform
                      duration-200

                      ${
                        accountOpen
                          ? "rotate-90"
                          : ""
                      }
                    `}
                  />
                </button>

                {accountOpen && (
                  <div
                    className="
                      absolute
                      bottom-[calc(100%+8px)]
                      left-3
                      right-3
                      z-[90]
                      overflow-hidden
                      rounded-2xl
                      border
                      border-blue-100
                      bg-white
                      p-1.5
                      shadow-[0_18px_45px_rgba(30,64,175,0.16)]
                    "
                  >
                    <Link
                      href="/profile"
                      onClick={onCloseMobile}
                      className="
                        flex
                        items-center
                        gap-3
                        rounded-xl
                        px-3
                        py-2.5
                        text-decoration-none
                        text-sm
                        font-bold
                        text-black
                        transition
                        hover:bg-blue-50
                        hover:text-blue-700
                      "
                    >
                      <UserRound size={17} />
                      Profile
                    </Link>

                    <div className="my-1 border-t border-blue-100" />

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="
                        flex
                        w-full
                        items-center
                        gap-3
                        rounded-xl
                        border-0
                        bg-white
                        px-3
                        py-2.5
                        text-left
                        text-sm
                        font-bold
                        text-blue-700
                        transition
                        hover:bg-blue-600
                        hover:text-white
                      "
                    >
                      <LogOut size={17} />
                      Sign out
                    </button>
                  </div>
                )}
              </>
            )
          ) : (
            !isAuthLoading &&
            (collapsed ? (
              <div className="hidden justify-center lg:flex">
                <InstantTooltip label="Login">
                  <Link
                    href="/login"
                    className="
                      flex
                      h-11
                      w-14
                      items-center
                      justify-center
                      rounded-xl
                      bg-blue-600
                      text-decoration-none
                      text-white
                      transition
                      hover:bg-blue-700
                    "
                  >
                    <LogIn size={18} />
                  </Link>
                </InstantTooltip>
              </div>
            ) : (
              <Link
                href="/login"
                onClick={onCloseMobile}
                className="
                  flex
                  min-h-11
                  items-center
                  justify-center
                  gap-2
                  rounded-xl
                  bg-blue-600
                  px-4
                  text-decoration-none
                  text-sm
                  font-black
                  text-white
                  transition
                  hover:bg-blue-700
                "
              >
                <LogIn size={18} />
                Login
              </Link>
            ))
          )}
        </footer>
      </aside>
    </>
  );
}