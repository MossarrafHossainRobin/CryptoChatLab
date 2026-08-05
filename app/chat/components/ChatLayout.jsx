"use client";

export default function ChatLayout({
  sidebar,
  chat,
  info,
  mobileView = "sidebar",
}) {
  return (
    <main className="h-[100dvh] min-h-[620px] overflow-hidden bg-[#eef1f4] p-0 lg:p-3">
      <div
        className="
          mx-auto
          h-full
          w-full
          max-w-[1800px]
          overflow-hidden
          bg-white
          lg:grid
          lg:grid-cols-[320px_minmax(0,1fr)_330px]
          lg:gap-3
          lg:bg-transparent
        "
      >
        {/* Column 1: Conversation list */}
        <aside
          className={`
            h-full
            min-h-0
            overflow-hidden
            bg-white
            lg:block
            lg:rounded-[28px]
            lg:border
            lg:border-black/5
            lg:shadow-sm

            ${
              mobileView === "sidebar"
                ? "block"
                : "hidden"
            }
          `}
        >
          {sidebar}
        </aside>

        {/* Column 2: Main chat */}
        <section
          className={`
            h-full
            min-h-0
            min-w-0
            overflow-hidden
            bg-white
            lg:block
            lg:rounded-[28px]
            lg:border
            lg:border-black/5
            lg:shadow-sm

            ${
              mobileView === "chat"
                ? "block"
                : "hidden"
            }
          `}
        >
          {chat}
        </section>

        {/* Column 3: Conversation information */}
        <aside
          className={`
            h-full
            min-h-0
            overflow-hidden
            bg-white
            lg:block
            lg:rounded-[28px]
            lg:border
            lg:border-black/5
            lg:shadow-sm

            ${
              mobileView === "info"
                ? "block"
                : "hidden"
            }
          `}
        >
          {info}
        </aside>
      </div>
    </main>
  );
}