"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Plus, Send, Sparkles, X } from "lucide-react";
import { useApp } from "@/context/AppContext";
import { Dish } from "@/types";

export function ShareDishModal() {
  const { shareTargetDish, closeShareModal } = useApp();

  return (
    <AnimatePresence>
      {shareTargetDish && (
        <ShareDishDialog
          key={shareTargetDish.id}
          dish={shareTargetDish}
          onClose={closeShareModal}
        />
      )}
    </AnimatePresence>
  );
}

function ShareDishDialog({
  dish,
  onClose,
}: {
  dish: Dish;
  onClose: () => void;
}) {
  const router = useRouter();
  const { conversations, sendMessage, startConversation, showToast } = useApp();

  const [selectedConvId, setSelectedConvId] = useState<string>(
    conversations[0]?.id || "conv-aarav"
  );
  const [note, setNote] = useState(
    `Yo, check out ${dish.name}! Should we get this?`
  );
  const [newFriendName, setNewFriendName] = useState("");
  const [sentTo, setSentTo] = useState<string[]>([]);

  const handleSend = (openChatAfter: boolean) => {
    let targetId = selectedConvId;

    if (newFriendName.trim()) {
      targetId = startConversation(newFriendName.trim());
    }

    const targetConv = conversations.find((c) => c.id === targetId);
    sendMessage(targetId, note, dish.id);
    setSentTo((prev) => [...prev, targetId]);

    showToast({
      message: `Shared ${dish.name}`,
      subtext: `Sent to ${newFriendName.trim() || targetConv?.name || "friend"}`,
      variant: "share",
      actionLabel: openChatAfter ? undefined : "Open Chat",
      actionHref: openChatAfter ? undefined : `/chat?conv=${targetId}`,
    });

    setNewFriendName("");
    if (openChatAfter) {
      onClose();
      router.push(`/chat?conv=${targetId}`);
    }
  };

  return (
    <motion.div
      key="share-modal-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-md sm:items-center sm:p-4"
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Share dish with friends"
        initial={{ opacity: 0, y: 36, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.96 }}
        transition={{ type: "spring", stiffness: 380, damping: 30 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-t-3xl border border-white/12 bg-[#121219] p-5 shadow-2xl sm:rounded-3xl sm:p-6"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#FFB800]" />
            <h3 className="font-display text-lg font-bold text-white">
              Share Craving in Chat
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-zinc-300 transition hover:bg-white/20 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.04] p-2.5">
          <img
            src={dish.image}
            alt={dish.name}
            className="h-14 w-14 rounded-xl object-cover"
          />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-white">{dish.name}</p>
            <p className="truncate text-xs text-zinc-400">
              {dish.restaurantName}
            </p>
            <p className="mt-0.5 font-mono-num text-xs font-bold text-[#FF7A00]">
              ₹{dish.price}
            </p>
          </div>
        </div>

        <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-zinc-400">
          Send to Friend or Group
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {conversations.map((conv) => {
            const isSelected =
              selectedConvId === conv.id && !newFriendName.trim();
            const alreadySent = sentTo.includes(conv.id);
            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => {
                  setNewFriendName("");
                  setSelectedConvId(conv.id);
                }}
                className={`flex items-center gap-2.5 rounded-2xl border p-2.5 text-left transition ${
                  isSelected
                    ? "border-[#FF5200] bg-[#FF5200]/15"
                    : "border-white/10 bg-white/[0.03] hover:bg-white/[0.07]"
                }`}
              >
                <span
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-black"
                  style={{ backgroundColor: conv.avatarColor }}
                >
                  {conv.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-white">
                    {conv.name}
                  </p>
                  <p className="truncate text-[10px] text-zinc-400">
                    {alreadySent
                      ? "Sent!"
                      : conv.isGroup
                      ? "Group"
                      : conv.online
                      ? "Online"
                      : "Active"}
                  </p>
                </div>
                {alreadySent && (
                  <Check className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-3">
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2">
            <Plus className="h-3.5 w-3.5 text-zinc-400" />
            <input
              type="text"
              value={newFriendName}
              onChange={(e) => setNewFriendName(e.target.value)}
              placeholder="Or start chat with new friend name..."
              className="w-full bg-transparent text-xs text-white placeholder:text-zinc-500 focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-3">
          <textarea
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Add a craving note..."
            className="w-full resize-none rounded-2xl border border-white/10 bg-white/[0.04] p-3 text-xs text-white placeholder:text-zinc-500 focus:border-[#FF5200]/70 focus:outline-none"
          />
        </div>

        <div className="mt-4 flex gap-2.5">
          <button
            type="button"
            onClick={() => handleSend(false)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl border border-white/12 bg-white/[0.05] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/10 active:scale-95"
          >
            <Send className="h-3.5 w-3.5" />
            Send Only
          </button>
          <button
            type="button"
            onClick={() => handleSend(true)}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#FF5200] to-[#FF7A00] px-4 py-2.5 text-xs font-bold text-white shadow-[0_6px_22px_rgba(255,82,0,0.4)] transition hover:brightness-110 active:scale-95"
          >
            <Send className="h-3.5 w-3.5" />
            Send &amp; Open Chat
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
