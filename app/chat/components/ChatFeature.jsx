"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  MessageCircle,
} from "lucide-react";

import {
  useAuth,
} from "@/contexts/AuthContext";

import {
  auth,
} from "@/lib/firebase";

import ChatLayout from "./ChatLayout";
import ChatSidebar from "./ChatSidebar";
import ChatWindow from "./ChatWindow";
import ChatInfoPanel from "./ChatInfoPanel";
import EmptyConversation from "./EmptyConversation";

import useChatUsers from "../hooks/useChatUsers";
import useConversations from "../hooks/useConversations";
import useConversation from "../hooks/useConversations";

import {
  ensureConversation,
  setPresence,
  updateConversationCryptoSettings,
} from "../lib/chatService";

function EmptyInfoPanel() {
  return (
    <div
      className="
        flex
        h-full
        items-center
        justify-center
        px-6
        text-center
      "
    >
      <div>
        <span
          className="
            mx-auto
            flex
            h-14
            w-14
            items-center
            justify-center
            rounded-full
            bg-green-50
            text-green-700
          "
        >
          <MessageCircle size={25} />
        </span>

        <p
          className="
            mb-0
            mt-4
            text-sm
            font-black
            text-slate-900
          "
        >
          Conversation details
        </p>

        <p
          className="
            mb-0
            mt-1
            text-xs
            leading-5
            text-slate-500
          "
        >
          Select a student to manage the
          algorithm and shared secret key.
        </p>
      </div>
    </div>
  );
}

export default function ChatFeature() {
  const {
    user,
    loading,
    authLoading,
  } = useAuth();

  const authPending =
    loading ??
    authLoading ??
    false;

  const firebaseUser =
    auth.currentUser;

  const canUseChat =
    !authPending &&
    Boolean(user?.uid) &&
    Boolean(firebaseUser?.uid) &&
    user.uid === firebaseUser.uid;

  const {
    users,
    loading: usersLoading,
    error: usersError,
  } = useChatUsers(
    canUseChat ? user : null
  );

  const {
    conversations,
    loading:
      conversationsLoading,
    error:
      conversationsError,
  } = useConversations(
    canUseChat ? user : null
  );

  const [
    activeUser,
    setActiveUser,
  ] = useState(null);

  const [
    conversationId,
    setConversationId,
  ] = useState("");

  const [
    mobileView,
    setMobileView,
  ] = useState("sidebar");

  const [
    selecting,
    setSelecting,
  ] = useState(false);

  const [
    savingSettings,
    setSavingSettings,
  ] = useState(false);

  const conversation =
    useConversation(
      conversationId
    );

  useEffect(() => {
    if (!canUseChat) {
      return undefined;
    }

    setPresence(
      user,
      "online"
    ).catch((error) => {
      console.error(
        "[online presence failed]",
        error
      );
    });

    function handleVisibility() {
      setPresence(
        user,
        document.hidden
          ? "away"
          : "online"
      ).catch((error) => {
        console.error(
          "[presence update failed]",
          error
        );
      });
    }

    document.addEventListener(
      "visibilitychange",
      handleVisibility
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        handleVisibility
      );
    };
  }, [
    canUseChat,
    user?.uid,
  ]);

  async function selectUser(
    selectedUser
  ) {
    if (
      !canUseChat ||
      !selectedUser?.uid ||
      selecting
    ) {
      return;
    }

    setSelecting(true);

    try {
      const id =
        await ensureConversation(
          user,
          selectedUser
        );

      setActiveUser(
        selectedUser
      );

      setConversationId(id);

      setMobileView("chat");
    } catch (error) {
      console.error(
        "[select conversation failed]",
        error
      );

      window.alert(
        error?.message ||
          "Could not open conversation."
      );
    } finally {
      setSelecting(false);
    }
  }

  async function saveCryptoSettings(
    settings
  ) {
    if (!conversationId) {
      return;
    }

    setSavingSettings(true);

    try {
      await updateConversationCryptoSettings({
        conversationId,
        ...settings,
      });
    } catch (error) {
      console.error(
        "[save crypto settings failed]",
        error
      );

      window.alert(
        error?.message ||
          "Could not save the secret key."
      );
    } finally {
      setSavingSettings(false);
    }
  }

  const visibleError =
    usersError ||
    conversationsError;

  const sidebarPanel = (
    <ChatSidebar
      user={user}
      users={users}
      conversations={
        conversations
      }
      activeUser={activeUser}
      onSelectUser={
        selectUser
      }
    />
  );

  const chatPanel =
    activeUser &&
    conversationId ? (
      <ChatWindow
        user={user}
        otherUser={activeUser}
        conversationId={
          conversationId
        }
        onBack={() =>
          setMobileView(
            "sidebar"
          )
        }
        onOpenInfo={() =>
          setMobileView(
            "info"
          )
        }
      />
    ) : (
      <EmptyConversation />
    );

  const infoPanel =
    activeUser &&
    conversationId ? (
      <ChatInfoPanel
        otherUser={activeUser}
        conversation={
          conversation
        }
        onSave={
          saveCryptoSettings
        }
        onClose={() =>
          setMobileView(
            "chat"
          )
        }
        saving={
          savingSettings
        }
      />
    ) : (
      <EmptyInfoPanel />
    );

  if (
    authPending ||
    (
      user?.uid &&
      !firebaseUser
    )
  ) {
    return (
      <div
        className="
          flex
          min-h-screen
          items-center
          justify-center
          bg-[#eef1f4]
        "
      >
        <div className="text-center">
          <div
            className="
              mx-auto
              h-10
              w-10
              animate-spin
              rounded-full
              border-4
              border-green-100
              border-t-green-700
            "
          />

          <p
            className="
              mb-0
              mt-3
              text-sm
              font-bold
              text-slate-500
            "
          >
            Connecting chat...
          </p>
        </div>
      </div>
    );
  }

  if (!user?.uid) {
    return (
      <div
        className="
          flex
          min-h-screen
          items-center
          justify-center
          bg-[#eef1f4]
          p-5
        "
      >
        <div
          className="
            rounded-[28px]
            bg-white
            p-7
            text-center
            shadow-sm
            ring-1
            ring-black/5
          "
        >
          <h1
            className="
              mb-0
              text-xl
              font-black
              text-slate-950
            "
          >
            Login required
          </h1>

          <p
            className="
              mb-0
              mt-2
              text-sm
              text-slate-500
            "
          >
            Sign in before opening chat.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative">
      <ChatLayout
        mobileView={mobileView}
        sidebar={sidebarPanel}
        chat={chatPanel}
        info={infoPanel}
      />

      {(
        usersLoading ||
        conversationsLoading ||
        selecting
      ) && (
        <div
          className="
            pointer-events-none
            fixed
            inset-0
            z-[100]
            flex
            items-center
            justify-center
            bg-white/35
            backdrop-blur-[1px]
          "
        >
          <div
            className="
              h-9
              w-9
              animate-spin
              rounded-full
              border-4
              border-green-100
              border-t-green-700
            "
          />
        </div>
      )}

      {visibleError && (
        <div
          className="
            fixed
            bottom-4
            left-1/2
            z-[110]
            -translate-x-1/2
            rounded-xl
            bg-red-600
            px-4
            py-2.5
            text-xs
            font-bold
            text-white
            shadow-lg
          "
        >
          {visibleError}
        </div>
      )}
    </div>
  );
}