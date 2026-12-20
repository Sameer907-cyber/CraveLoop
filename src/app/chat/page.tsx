"use client";

import React, { Suspense, useState } from "react";
import { useSearchParams } from "next/navigation";
import { MessageCircleHeart, Users } from "lucide-react";
import { ChatWindow } from "@/components/ChatWindow";
import { GroupOrder } from "@/components/GroupOrder";
import { useApp } from "@/context/AppContext";

function ChatPageInner() {
  const searchParams = useSearchParams();
  const convParam = searchParams.get("conv");
  const tabParam = searchParams.get("tab");
  const { groupOrder, createGroupOrder } = useApp();

  const [tabOverride, setTabOverride] = useState<"chat" | "group" | null>(null);
  const tab = tabOverride ?? (tabParam === "group" ? "group" : "chat");

  const handleStartGroupWith = (friendName: string) => {
    const alreadyIn = groupOrder.participants.some(
      (p) => p.name.toLowerCase() === friendName.toLowerCase()
    );
    if (!alreadyIn) {
      createGroupOrder(`${friendName} & You Cravings`, [friendName]);
    }
    setTabOverride("group");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-10 pt-5 sm:px-6">
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
            Crave <span className="text-[#FF5200]">Together</span>
          </h1>
          <p className="mt-1 text-xs text-zinc-400 sm:text-sm">
            Share dishes straight into chat, react with friends, and build one
            shared group order.
          </p>
        </div>

        {/* Mode Switcher */}
        <div className="inline-flex self-start rounded-full border border-white/12 bg-white/[0.04] p-1">
          <button
            type="button"
            onClick={() => setTabOverride("chat")}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
              tab === "chat"
                ? "bg-[#FF5200] text-white shadow"
                : "text-zinc-300 hover:text-white"
            }`}
          >
            <MessageCircleHeart className="h-3.5 w-3.5" />
            Friend Chats
          </button>
          <button
            type="button"
            onClick={() => setTabOverride("group")}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
              tab === "group"
                ? "bg-[#FF5200] text-white shadow"
                : "text-zinc-300 hover:text-white"
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Order Together
            {groupOrder.items.length > 0 && (
              <span className="rounded-full bg-black/30 px-1.5 py-0.5 font-mono-num text-[10px]">
                {groupOrder.items.reduce((s, i) => s + i.quantity, 0)}
              </span>
            )}
          </button>
        </div>
      </div>

      {tab === "chat" ? (
        <ChatWindow
          key={convParam || "default"}
          initialConvId={convParam}
          onStartGroupWith={handleStartGroupWith}
        />
      ) : (
        <GroupOrder />
      )}
    </div>
  );
}

export default function ChatPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          <div className="h-[540px] animate-pulse rounded-[2rem] bg-white/[0.04]" />
        </div>
      }
    >
      <ChatPageInner />
    </Suspense>
  );
}
