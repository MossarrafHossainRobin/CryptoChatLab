"use client";

import {
  ArrowLeft,
  Info,
  LockKeyhole,
} from "lucide-react";

import Avatar from "./Avatar";
import {
  getDisplayName,
} from "../lib/format";

export default function ChatHeader({
  otherUser,
  algorithmLabel,
  onBack,
  onOpenInfo,
}) {
  return (
    <header
      className="
        flex
        h-[72px]
        shrink-0
        items-center
        justify-between
        border-b
        border-slate-100
        bg-white
        px-3
        sm:px-4
      "
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to conversations"
          className="
            flex
            h-10
            w-10
            shrink-0
            items-center
            justify-center
            rounded-full
            text-green-700
            transition
            hover:bg-green-50
            lg:hidden
          "
        >
          <ArrowLeft size={21} />
        </button>

        <Avatar
          user={otherUser}
          size="h-11 w-11"
          showOnline
        />

        <div className="min-w-0">
          <p
            className="
              mb-0
              truncate
              text-[15px]
              font-black
              text-slate-950
            "
          >
            {getDisplayName(otherUser)}
          </p>

          <p
            className="
              mb-0
              mt-0.5
              flex
              items-center
              gap-1
              truncate
              text-[11px]
              font-semibold
              text-green-700
            "
          >
            <LockKeyhole size={11} />

            {algorithmLabel} encrypted chat
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onOpenInfo}
        aria-label="Open conversation information"
        className="
          flex
          h-10
          w-10
          shrink-0
          items-center
          justify-center
          rounded-full
          text-green-700
          transition
          hover:bg-green-50
          lg:hidden
        "
      >
        <Info size={20} />
      </button>
    </header>
  );
}