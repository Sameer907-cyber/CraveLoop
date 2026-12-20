"use client";

import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  MessageSquarePlus,
  Plus,
  Send,
  ShoppingBag,
  Smile,
  Sparkles,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useApp } from "@/context/AppContext";
import { useCart } from "@/context/CartContext";
import { DISHES, getDishById } from "@/data/dishes";
import { EXTRA_SUGGESTED_FRIENDS } from "@/data/conversations";
import { VegBadge } from "@/components/VegBadge";

const QUICK_EMOJIS = ["🔥", "🤤", "❤️", "🙌", "🍕", "😋"];
const REACTION_CHOICES = ["🔥", "🤤", "❤️", "🙌"];

interface ChatWindowProps {
  initialConvId?: string | null;
  onStartGroupWith?: (friendName: string) => void;
}

export function ChatWindow({
  initialConvId,
  onStartGroupWith,
}: ChatWindowProps) {
  const {
    conversations,
    typingConvId,
    sendMessage,
    toggleReaction,
    startConversation,
    openDishDetail,
    showToast,
  } = useApp();
  const { addToCart } = useCart();

  const [activeConvId, setActiveConvId] = useState<string>(
    initialConvId && conversations.some((c) => c.id === initialConvId)
      ? initialConvId
      : conversations[0]?.id || "conv-aarav"
  );
  const [mobileShowThread, setMobileShowThread] = useState(
    Boolean(initialConvId)
  );
  const [draft, setDraft] = useState("");
  const [showEmojiBar, setShowEmojiBar] = useState(false);
  const [showDishPicker, setShowDishPicker] = useState(false);
  const [showNewChatModal, setShowNewChatModal] = useState(false);
  const [newChatName, setNewChatName] = useState("");

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeConv =
    conversations.find((c) => c.id === activeConvId) || conversations[0];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeConv?.messages.length, typingConvId]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv || !draft.trim()) return;
    sendMessage(activeConv.id, draft);
    setDraft("");
    setShowEmojiBar(false);
  };

  const handleShareDishInChat = (dishId: string) => {
    if (!activeConv) return;
    const dish = getDishById(dishId);
    if (!dish) return;
    sendMessage(activeConv.id, `Check out ${dish.name} — looks unreal!`, dishId);
    setShowDishPicker(false);
  };

  const handleCreateNewChat = (name: string, handle?: string, color?: string) => {
    if (!name.trim()) return;
    const id = startConversation(name.trim(), handle, color);
    setActiveConvId(id);
    setMobileShowThread(true);
    setNewChatName("");
    setShowNewChatModal(false);
  };

  return (
    <div className="relative grid h-[calc(100vh-14.5rem)] min-h-[540px] overflow-hidden rounded-[2rem] border border-white/10 bg-[#101016] shadow-2xl md:h-[640px] md:grid-cols-12">
      {/* Left Sidebar: Friend List */}
      <aside
        className={`flex flex-col border-r border-white/[0.08] bg-[#0C0C11] md:col-span-4 lg:col-span-4 ${
          mobileShowThread ? "hidden md:flex" : "flex"
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3.5">
          <div>
            <h2 className="font-display text-base font-bold text-white">
              Crave Chats
            </h2>
            <p className="text-[11px] text-zinc-400">
              {conversations.filter((c) => c.online).length} active now
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowNewChatModal(true)}
            className="inline-flex items-center gap-1 rounded-full bg-[#FF5200]/15 border border-[#FF5200]/40 px-3 py-1.5 text-xs font-semibold text-[#FF8A4C] transition hover:bg-[#FF5200]/25"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" />
            New Chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {conversations.map((conv) => {
            const lastMsg = conv.messages[conv.messages.length - 1];
            const isSelected = conv.id === activeConv?.id;
            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => {
                  setActiveConvId(conv.id);
                  setMobileShowThread(true);
                }}
                className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition ${
                  isSelected
                    ? "bg-white/[0.08] border border-white/10"
                    : "hover:bg-white/[0.04] border border-transparent"
                }`}
              >
                <div className="relative shrink-0">
                  <span
                    className="flex h-11 w-11 items-center justify-center rounded-full text-sm font-extrabold text-black"
                    style={{ backgroundColor: conv.avatarColor }}
                  >
                    {conv.initials}
                  </span>
                  {conv.online && (
                    <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#0C0C11] bg-emerald-400" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-bold text-white">
                      {conv.name}
                    </span>
                    <span className="shrink-0 text-[10px] text-zinc-500">
                      {lastMsg?.timestamp || ""}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs text-zinc-400">
                    {lastMsg?.sharedDishId
                      ? `🍽️ Shared ${getDishById(lastMsg.sharedDishId)?.name || "a dish"}`
                      : lastMsg?.text || conv.status}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Right Pane: Active Thread */}
      <section
        className={`flex h-full flex-col overflow-hidden bg-[#101016] md:col-span-8 lg:col-span-8 ${
          mobileShowThread ? "flex" : "hidden md:flex"
        }`}
      >
        {activeConv && (
          <>
            {/* Thread Header */}
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#13131B]/90 px-4 py-3 backdrop-blur-md">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => setMobileShowThread(false)}
                  aria-label="Back to friend list"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.06] text-zinc-200 md:hidden"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <div className="relative shrink-0">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-full text-xs font-extrabold text-black"
                    style={{ backgroundColor: activeConv.avatarColor }}
                  >
                    {activeConv.initials}
                  </span>
                  {activeConv.online && (
                    <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-[#13131B] bg-emerald-400" />
                  )}
                </div>
                <div className="min-w-0">
                  <h3 className="truncate font-display text-sm font-bold text-white sm:text-base">
                    {activeConv.name}
                  </h3>
                  <p className="truncate text-[11px] text-zinc-400">
                    {typingConvId === activeConv.id
                      ? "typing..."
                      : activeConv.status}
                  </p>
                </div>
              </div>

              {onStartGroupWith && (
                <button
                  type="button"
                  onClick={() =>
                    onStartGroupWith(
                      activeConv.isGroup ? "Aarav" : activeConv.name
                    )
                  }
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/12 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
                >
                  <Users className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Order Together</span>
                  <span className="sm:hidden">Group</span>
                </button>
              )}
            </div>

            {/* Messages Stream */}
            <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
              {activeConv.messages.map((msg) => {
                const isMe = msg.senderId === "me";
                const sharedDish = msg.sharedDishId
                  ? getDishById(msg.sharedDishId)
                  : undefined;

                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex flex-col ${
                      isMe ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`max-w-[85%] sm:max-w-[75%] ${
                        isMe ? "items-end" : "items-start"
                      } flex flex-col gap-1`}
                    >
                      {!isMe && (
                        <span className="px-1 text-[11px] font-semibold text-zinc-400">
                          {msg.senderName}
                        </span>
                      )}

                      {/* Text bubble */}
                      {msg.text && (
                        <div
                          className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                            isMe
                              ? "rounded-br-sm bg-gradient-to-r from-[#FF5200] to-[#FF7A00] text-white"
                              : "rounded-bl-sm border border-white/10 bg-[#1A1A24] text-zinc-100"
                          }`}
                        >
                          {msg.text}
                        </div>
                      )}

                      {/* Shared Rich Dish Card inside Chat */}
                      {sharedDish && (
                        <div className="mt-1 w-64 overflow-hidden rounded-2xl border border-white/12 bg-[#16161F] shadow-xl sm:w-72">
                          <button
                            type="button"
                            onClick={() => openDishDetail(sharedDish)}
                            className="relative h-36 w-full overflow-hidden text-left"
                          >
                            <img
                              src={sharedDish.image}
                              alt={sharedDish.name}
                              className="h-full w-full object-cover transition hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#16161F] via-transparent to-black/25" />
                            <span className="absolute left-2.5 top-2.5 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-semibold text-[#FFB800] backdrop-blur-md">
                              Shared Craving
                            </span>
                          </button>
                          <div className="p-3">
                            <div className="flex items-center justify-between gap-2">
                              <VegBadge isVeg={sharedDish.isVeg} />
                              <span className="text-[11px] text-zinc-400">
                                {sharedDish.deliveryTime}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => openDishDetail(sharedDish)}
                              className="mt-1 block text-left font-display text-sm font-bold text-white hover:text-[#FF7A00]"
                            >
                              {sharedDish.name}
                            </button>
                            <p className="text-[11px] text-zinc-400">
                              {sharedDish.restaurantName}
                            </p>

                            <div className="mt-3 flex items-center justify-between">
                              <span className="font-mono-num text-sm font-extrabold text-white">
                                ₹{sharedDish.price}
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  addToCart(sharedDish, 1);
                                  showToast({
                                    message: `Added ${sharedDish.name} from chat`,
                                    variant: "success",
                                    actionLabel: "Cart",
                                    actionHref: "/cart",
                                  });
                                }}
                                className="inline-flex items-center gap-1 rounded-xl bg-[#FF5200] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-[#ff6820] active:scale-95"
                              >
                                <ShoppingBag className="h-3 w-3" />
                                Add to Cart
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Reactions + Timestamp row */}
                      <div className="mt-0.5 flex flex-wrap items-center gap-1.5 px-1">
                        {msg.reactions.map((r) => (
                          <button
                            key={r.emoji}
                            type="button"
                            onClick={() =>
                              toggleReaction(activeConv.id, msg.id, r.emoji)
                            }
                            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] transition ${
                              r.reactedByMe
                                ? "border-[#FF5200]/60 bg-[#FF5200]/15 text-white"
                                : "border-white/10 bg-white/[0.04] text-zinc-300"
                            }`}
                          >
                            <span>{r.emoji}</span>
                            <span className="font-mono-num text-[10px]">
                              {r.count}
                            </span>
                          </button>
                        ))}

                        <div className="flex items-center gap-0.5 opacity-70 hover:opacity-100">
                          {REACTION_CHOICES.map((em) => (
                            <button
                              key={em}
                              type="button"
                              onClick={() =>
                                toggleReaction(activeConv.id, msg.id, em)
                              }
                              aria-label={`React with ${em}`}
                              className="rounded-full px-1 text-[11px] transition hover:scale-125 hover:bg-white/10"
                            >
                              {em}
                            </button>
                          ))}
                        </div>

                        <span className="text-[10px] text-zinc-500">
                          {msg.timestamp}
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}

              {typingConvId === activeConv.id && (
                <div className="flex items-center gap-2 px-2 text-xs text-zinc-400">
                  <span className="flex gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-400 animate-bounce" />
                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-400 animate-bounce [animation-delay:150ms]" />
                    <span className="h-1.5 w-1.5 rounded-full bg-zinc-400 animate-bounce [animation-delay:300ms]" />
                  </span>
                  <span>
                    {activeConv.isGroup ? "Aarav" : activeConv.name} is
                    typing...
                  </span>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Dish Picker Drawer inside Chat */}
            <AnimatePresence>
              {showDishPicker && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-t border-white/10 bg-[#15151E] px-4 py-3 overflow-hidden"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-xs font-bold text-[#FFB800]">
                      <Sparkles className="h-3.5 w-3.5" />
                      Tap a dish to drop into chat
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowDishPicker(false)}
                      className="text-zinc-400 hover:text-white"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
                    {DISHES.slice(0, 10).map((dish) => (
                      <button
                        key={dish.id}
                        type="button"
                        onClick={() => handleShareDishInChat(dish.id)}
                        className="flex w-44 shrink-0 items-center gap-2 rounded-2xl border border-white/10 bg-black/40 p-2 text-left transition hover:border-[#FF5200]"
                      >
                        <img
                          src={dish.image}
                          alt={dish.name}
                          className="h-11 w-11 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-white">
                            {dish.name}
                          </p>
                          <p className="font-mono-num text-[11px] text-[#FF7A00]">
                            ₹{dish.price}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Quick Emoji Picker */}
            <AnimatePresence>
              {showEmojiBar && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="flex items-center gap-2 border-t border-white/[0.07] bg-[#14141C] px-4 py-2"
                >
                  {QUICK_EMOJIS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setDraft((d) => `${d}${emoji}`)}
                      className="rounded-xl px-2 py-1 text-lg transition hover:bg-white/10 active:scale-90"
                    >
                      {emoji}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Message Input Composer */}
            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-white/[0.08] bg-[#0D0D13] p-3"
            >
              <button
                type="button"
                onClick={() => {
                  setShowDishPicker((v) => !v);
                  setShowEmojiBar(false);
                }}
                aria-label="Share a food card"
                title="Share a dish card"
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition ${
                  showDishPicker
                    ? "border-[#FF5200] bg-[#FF5200]/20 text-[#FF7A00]"
                    : "border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/10"
                }`}
              >
                <UtensilsCrossed className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setShowEmojiBar((v) => !v);
                  setShowDishPicker(false);
                }}
                aria-label="Toggle emoji picker"
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition ${
                  showEmojiBar
                    ? "border-[#FFB800] bg-[#FFB800]/20 text-[#FFB800]"
                    : "border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/10"
                }`}
              >
                <Smile className="h-4 w-4" />
              </button>

              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Message ${activeConv.name}...`}
                className="flex-1 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#FF5200]/70 focus:outline-none"
              />

              <button
                type="submit"
                disabled={!draft.trim()}
                aria-label="Send message"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-[#FF5200] to-[#FF7A00] text-white shadow-md transition hover:brightness-110 disabled:opacity-40 active:scale-90"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </>
        )}
      </section>

      {/* Start New Conversation Modal */}
      <AnimatePresence>
        {showNewChatModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowNewChatModal(false)}
            className="absolute inset-0 z-30 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl border border-white/12 bg-[#14141D] p-5 shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white">
                  Start New Crave Chat
                </h3>
                <button
                  type="button"
                  onClick={() => setShowNewChatModal(false)}
                  className="rounded-full bg-white/10 p-1.5 text-zinc-300 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Suggested Friends
              </p>
              <div className="mt-2 space-y-2">
                {EXTRA_SUGGESTED_FRIENDS.map((f) => (
                  <button
                    key={f.name}
                    type="button"
                    onClick={() => handleCreateNewChat(f.name, f.handle, f.color)}
                    className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-2.5 text-left transition hover:border-[#FF5200]/50 hover:bg-white/[0.07]"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-black"
                        style={{ backgroundColor: f.color }}
                      >
                        {f.name.slice(0, 2).toUpperCase()}
                      </span>
                      <div>
                        <p className="text-xs font-bold text-white">{f.name}</p>
                        <p className="text-[11px] text-zinc-400">{f.handle}</p>
                      </div>
                    </div>
                    <Plus className="h-4 w-4 text-[#FF7A00]" />
                  </button>
                ))}
              </div>

              <div className="mt-4 flex gap-2">
                <input
                  type="text"
                  value={newChatName}
                  onChange={(e) => setNewChatName(e.target.value)}
                  placeholder="Or type any friend's name..."
                  className="flex-1 rounded-xl border border-white/10 bg-white/[0.05] px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleCreateNewChat(newChatName)}
                  disabled={!newChatName.trim()}
                  className="rounded-xl bg-[#FF5200] px-4 py-2 text-xs font-bold text-white disabled:opacity-40"
                >
                  Start
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
