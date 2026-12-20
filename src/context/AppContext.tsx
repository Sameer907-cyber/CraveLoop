"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import {
  Conversation,
  DemoOrder,
  Dish,
  GroupOrderSession,
  ToastMessage,
  UserProfile,
} from "@/types";
import {
  INITIAL_CONVERSATIONS,
  INITIAL_GROUP_SESSION,
} from "@/data/conversations";
import { DISHES, getDishById } from "@/data/dishes";
import { useHydrated, usePersistedState } from "@/hooks/usePersistedState";

const STORAGE_KEYS = {
  liked: "craveloop_liked_v1",
  saved: "craveloop_saved_v1",
  skipped: "craveloop_skipped_v1",
  recent: "craveloop_recent_v1",
  searches: "craveloop_searches_v1",
  profile: "craveloop_profile_v2",
  conversations: "craveloop_chats_v1",
  groupOrder: "craveloop_group_v1",
  orders: "craveloop_orders_v1",
};

const DEFAULT_LIKED = ["dish-cheese-burst-pizza", "dish-cold-coffee"];
const DEFAULT_SAVED = [
  "dish-chocolate-brownie",
  "dish-paneer-tikka",
  "dish-sushi",
];
const DEFAULT_SKIPPED: string[] = [];
const DEFAULT_RECENT = [
  "dish-cheese-burst-pizza",
  "dish-classic-cheeseburger",
  "dish-chicken-biryani",
];
const DEFAULT_SEARCHES = ["Cheese Burst", "Biryani", "Brownie"];

const DEFAULT_PROFILE: UserProfile = {
  name: "New User",
  handle: "@newuser.craves",
  location: "Indiranagar, Bengaluru",
  bio: "Late-night truffle pizza enthusiast & weekend biryani explorer.",
  dietaryTags: ["Cheese Lover", "Street Food", "Sweet Tooth"],
  avoidSpicy: false,
  vegPriority: false,
};

const DEFAULT_ORDERS: DemoOrder[] = [
  {
    id: "CL-90421",
    items: [
      { dish: DISHES[0], quantity: 1 },
      { dish: DISHES[13], quantity: 2 },
    ],
    subtotal: 757,
    deliveryFee: 0,
    taxes: 38,
    total: 795,
    address: "402, Skylight Lofts, 100 Feet Rd, Indiranagar, Bengaluru",
    paymentMethod: "Demo UPI · GPay",
    placedAt: "2 days ago · 9:42 PM",
    eta: "Delivered in 23 mins",
  },
];

interface AppContextValue {
  hydrated: boolean;
  likedIds: string[];
  savedIds: string[];
  skippedIds: string[];
  recentlyViewedIds: string[];
  recentSearches: string[];
  userProfile: UserProfile;
  conversations: Conversation[];
  groupOrder: GroupOrderSession;
  orderHistory: DemoOrder[];
  activeDetailDish: Dish | null;
  shareTargetDish: Dish | null;
  toasts: ToastMessage[];
  typingConvId: string | null;
  toggleLike: (dish: Dish) => void;
  toggleSave: (dish: Dish) => void;
  recordSkip: (dish: Dish) => void;
  resetSkips: () => void;
  recordViewed: (dishId: string) => void;
  addRecentSearch: (term: string) => void;
  clearRecentSearches: () => void;
  updateProfile: (partial: Partial<UserProfile>) => void;
  openDishDetail: (dish: Dish) => void;
  closeDishDetail: () => void;
  openShareModal: (dish: Dish) => void;
  closeShareModal: () => void;
  showToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;
  sendMessage: (
    conversationId: string,
    text: string,
    sharedDishId?: string
  ) => void;
  toggleReaction: (
    conversationId: string,
    messageId: string,
    emoji: string
  ) => void;
  startConversation: (
    name: string,
    handle?: string,
    avatarColor?: string
  ) => string;
  createGroupOrder: (title: string, friendNames: string[]) => void;
  addDishToGroupOrder: (dish: Dish, addedBy?: string) => void;
  updateGroupItemQty: (itemId: string, delta: number) => void;
  removeGroupItem: (itemId: string) => void;
  simulateFriendGroupPick: () => void;
  placeDemoOrder: (order: DemoOrder) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function formatNowTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const hydrated = useHydrated();
  const [likedIds, setLikedIds] = usePersistedState<string[]>(
    STORAGE_KEYS.liked,
    DEFAULT_LIKED
  );
  const [savedIds, setSavedIds] = usePersistedState<string[]>(
    STORAGE_KEYS.saved,
    DEFAULT_SAVED
  );
  const [skippedIds, setSkippedIds] = usePersistedState<string[]>(
    STORAGE_KEYS.skipped,
    DEFAULT_SKIPPED
  );
  const [recentlyViewedIds, setRecentlyViewedIds] = usePersistedState<string[]>(
    STORAGE_KEYS.recent,
    DEFAULT_RECENT
  );
  const [recentSearches, setRecentSearches] = usePersistedState<string[]>(
    STORAGE_KEYS.searches,
    DEFAULT_SEARCHES
  );
  const [userProfile, setUserProfile] = usePersistedState<UserProfile>(
    STORAGE_KEYS.profile,
    DEFAULT_PROFILE
  );
  const [conversations, setConversations] = usePersistedState<Conversation[]>(
    STORAGE_KEYS.conversations,
    INITIAL_CONVERSATIONS
  );
  const [groupOrder, setGroupOrder] = usePersistedState<GroupOrderSession>(
    STORAGE_KEYS.groupOrder,
    INITIAL_GROUP_SESSION
  );
  const [orderHistory, setOrderHistory] = usePersistedState<DemoOrder[]>(
    STORAGE_KEYS.orders,
    DEFAULT_ORDERS
  );

  const [activeDetailDish, setActiveDetailDish] = useState<Dish | null>(null);
  const [shareTargetDish, setShareTargetDish] = useState<Dish | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [typingConvId, setTypingConvId] = useState<string | null>(null);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = `toast-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const toggleLike = useCallback(
    (dish: Dish) => {
      setLikedIds((prev) => {
        const exists = prev.includes(dish.id);
        const next = exists
          ? prev.filter((id) => id !== dish.id)
          : [...prev, dish.id];
        showToast({
          message: exists
            ? `Removed like from ${dish.name}`
            : `Liked ${dish.name}`,
          subtext: exists
            ? undefined
            : `Personalising more ${dish.category} cravings for you`,
          variant: "info",
        });
        return next;
      });
    },
    [setLikedIds, showToast]
  );

  const toggleSave = useCallback(
    (dish: Dish) => {
      setSavedIds((prev) => {
        const exists = prev.includes(dish.id);
        const next = exists
          ? prev.filter((id) => id !== dish.id)
          : [...prev, dish.id];
        showToast({
          message: exists
            ? `Removed ${dish.name} from Saved`
            : `Saved ${dish.name} to Profile`,
          variant: "info",
          actionLabel: exists ? undefined : "Profile",
          actionHref: exists ? undefined : "/profile",
        });
        return next;
      });
    },
    [setSavedIds, showToast]
  );

  const recordSkip = useCallback(
    (dish: Dish) => {
      setSkippedIds((prev) =>
        prev.includes(dish.id) ? prev : [...prev, dish.id]
      );
    },
    [setSkippedIds]
  );

  const resetSkips = useCallback(() => {
    setSkippedIds([]);
  }, [setSkippedIds]);

  const recordViewed = useCallback(
    (dishId: string) => {
      setRecentlyViewedIds((prev) =>
        [dishId, ...prev.filter((id) => id !== dishId)].slice(0, 12)
      );
    },
    [setRecentlyViewedIds]
  );

  const addRecentSearch = useCallback(
    (term: string) => {
      const clean = term.trim();
      if (!clean) return;
      setRecentSearches((prev) =>
        [clean, ...prev.filter((t) => t.toLowerCase() !== clean.toLowerCase())].slice(
          0,
          6
        )
      );
    },
    [setRecentSearches]
  );

  const clearRecentSearches = useCallback(() => {
    setRecentSearches([]);
  }, [setRecentSearches]);

  const updateProfile = useCallback(
    (partial: Partial<UserProfile>) => {
      setUserProfile((prev) => ({ ...prev, ...partial }));
    },
    [setUserProfile]
  );

  const openDishDetail = useCallback(
    (dish: Dish) => {
      recordViewed(dish.id);
      setActiveDetailDish(dish);
    },
    [recordViewed]
  );

  const closeDishDetail = useCallback(() => {
    setActiveDetailDish(null);
  }, []);

  const openShareModal = useCallback((dish: Dish) => {
    setShareTargetDish(dish);
  }, []);

  const closeShareModal = useCallback(() => {
    setShareTargetDish(null);
  }, []);

  const sendMessage = useCallback(
    (conversationId: string, text: string, sharedDishId?: string) => {
      const cleanText = text.trim();
      if (!cleanText && !sharedDishId) return;

      const msgId = `msg-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const timestamp = formatNowTime();

      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== conversationId) return c;
          return {
            ...c,
            messages: [
              ...c.messages,
              {
                id: msgId,
                senderId: "me",
                senderName: "You",
                text: cleanText,
                timestamp,
                sharedDishId,
                reactions: [],
              },
            ],
          };
        })
      );

      setTypingConvId(conversationId);
      window.setTimeout(() => {
        setConversations((prev) => {
          const target = prev.find((c) => c.id === conversationId);
          if (!target) return prev;
          const sharedDish = sharedDishId
            ? getDishById(sharedDishId)
            : undefined;
          const responder = target.isGroup ? "Aarav" : target.name;
          let replyText = "Wait that sounds so good right now 👀";

          if (sharedDish) {
            replyText = `Whoa, ${sharedDish.name} from ${sharedDish.restaurantName}?! Adding that to my picks 🔥`;
          } else if (cleanText.toLowerCase().includes("order")) {
            replyText =
              "Let's lock in the Group Order! Drop whatever else you're craving.";
          } else if (cleanText.toLowerCase().includes("pizza")) {
            replyText = "Always yes to molten cheese crust 🍕";
          } else if (cleanText.toLowerCase().includes("dessert")) {
            replyText = "Brownie + cold coffee combo hits every time.";
          }

          return prev.map((c) =>
            c.id !== conversationId
              ? c
              : {
                  ...c,
                  messages: [
                    ...c.messages,
                    {
                      id: `reply-${Date.now()}`,
                      senderId: responder.toLowerCase(),
                      senderName: responder,
                      text: replyText,
                      timestamp: formatNowTime(),
                      reactions: [],
                    },
                  ],
                }
          );
        });
        setTypingConvId(null);
      }, 950);
    },
    [setConversations]
  );

  const toggleReaction = useCallback(
    (conversationId: string, messageId: string, emoji: string) => {
      setConversations((prev) =>
        prev.map((c) => {
          if (c.id !== conversationId) return c;
          return {
            ...c,
            messages: c.messages.map((m) => {
              if (m.id !== messageId) return m;
              const existing = m.reactions.find((r) => r.emoji === emoji);
              if (existing) {
                const updated = m.reactions
                  .map((r) => {
                    if (r.emoji !== emoji) return r;
                    const nextReacted = !r.reactedByMe;
                    const nextCount = nextReacted ? r.count + 1 : r.count - 1;
                    return { ...r, reactedByMe: nextReacted, count: nextCount };
                  })
                  .filter((r) => r.count > 0);
                return { ...m, reactions: updated };
              }
              return {
                ...m,
                reactions: [
                  ...m.reactions,
                  { emoji, count: 1, reactedByMe: true },
                ],
              };
            }),
          };
        })
      );
    },
    [setConversations]
  );

  const startConversation = useCallback(
    (name: string, handle?: string, avatarColor = "#F97316") => {
      const cleanName = name.trim();
      const existing = conversations.find(
        (c) => c.name.toLowerCase() === cleanName.toLowerCase()
      );
      if (existing) return existing.id;

      const id = `conv-${Date.now()}`;
      const initials = cleanName
        .split(" ")
        .map((s) => s[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);

      const newConv: Conversation = {
        id,
        name: cleanName,
        handle:
          handle || `@${cleanName.toLowerCase().replace(/\s+/g, ".")}.eats`,
        initials: initials || "FR",
        avatarColor,
        status: "Online on CraveLoop",
        online: true,
        messages: [
          {
            id: `welcome-${Date.now()}`,
            senderId: cleanName.toLowerCase(),
            senderName: cleanName,
            text: `Hey! What are we craving tonight? Share a card from Discover!`,
            timestamp: formatNowTime(),
            reactions: [],
          },
        ],
      };

      setConversations((prev) => [newConv, ...prev]);
      return id;
    },
    [conversations, setConversations]
  );

  const createGroupOrder = useCallback(
    (title: string, friendNames: string[]) => {
      const palette = ["#FFB800", "#10B981", "#38BDF8", "#EC4899", "#A855F7"];
      const participants = [
        {
          id: "p-you",
          name: "You",
          initials: "YO",
          color: "#FF5200",
          status: "picking" as const,
        },
        ...friendNames.map((fn, idx) => ({
          id: `p-${idx}-${fn.toLowerCase()}`,
          name: fn,
          initials: fn.slice(0, 2).toUpperCase(),
          color: palette[idx % palette.length],
          status: "picking" as const,
        })),
      ];
      const randomCode = Math.floor(100 + Math.random() * 899);
      setGroupOrder({
        id: `CL-SQUAD-${randomCode}`,
        title: title.trim() || "Squad Cravings Drop",
        host: "You",
        active: true,
        createdAt: formatNowTime(),
        participants,
        items: [],
      });
      showToast({
        message: `Started Group Order ${title || "Squad Cravings Drop"}`,
        subtext: `Invited ${friendNames.join(", ") || "your squad"}`,
        variant: "share",
      });
    },
    [setGroupOrder, showToast]
  );

  const addDishToGroupOrder = useCallback(
    (dish: Dish, addedBy = "You") => {
      setGroupOrder((prev) => {
        const participant = prev.participants.find((p) => p.name === addedBy);
        const color = participant?.color || "#FF5200";
        const existing = prev.items.find(
          (i) => i.dishId === dish.id && i.addedBy === addedBy
        );
        if (existing) {
          return {
            ...prev,
            items: prev.items.map((i) =>
              i.id === existing.id ? { ...i, quantity: i.quantity + 1 } : i
            ),
          };
        }
        return {
          ...prev,
          items: [
            ...prev.items,
            {
              id: `gi-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              dishId: dish.id,
              addedBy,
              addedByColor: color,
              quantity: 1,
            },
          ],
        };
      });
      showToast({
        message: `${addedBy} added ${dish.name} to Group Order`,
        variant: "success",
      });
    },
    [setGroupOrder, showToast]
  );

  const updateGroupItemQty = useCallback(
    (itemId: string, delta: number) => {
      setGroupOrder((prev) => ({
        ...prev,
        items: prev.items
          .map((item) =>
            item.id === itemId
              ? { ...item, quantity: item.quantity + delta }
              : item
          )
          .filter((item) => item.quantity > 0),
      }));
    },
    [setGroupOrder]
  );

  const removeGroupItem = useCallback(
    (itemId: string) => {
      setGroupOrder((prev) => ({
        ...prev,
        items: prev.items.filter((item) => item.id !== itemId),
      }));
    },
    [setGroupOrder]
  );

  const simulateFriendGroupPick = useCallback(() => {
    const friends = groupOrder.participants.filter((p) => p.name !== "You");
    const friend =
      friends[Math.floor(Math.random() * Math.max(friends.length, 1))] || {
        name: "Aarav",
        color: "#FFB800",
      };
    const randomDish = DISHES[Math.floor(Math.random() * DISHES.length)];
    addDishToGroupOrder(randomDish, friend.name);
    setGroupOrder((prev) => ({
      ...prev,
      participants: prev.participants.map((p) =>
        p.name === friend.name ? { ...p, status: "ready" } : p
      ),
    }));
  }, [groupOrder.participants, addDishToGroupOrder, setGroupOrder]);

  const placeDemoOrder = useCallback(
    (order: DemoOrder) => {
      setOrderHistory((prev) => [order, ...prev]);
    },
    [setOrderHistory]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      hydrated,
      likedIds,
      savedIds,
      skippedIds,
      recentlyViewedIds,
      recentSearches,
      userProfile,
      conversations,
      groupOrder,
      orderHistory,
      activeDetailDish,
      shareTargetDish,
      toasts,
      typingConvId,
      toggleLike,
      toggleSave,
      recordSkip,
      resetSkips,
      recordViewed,
      addRecentSearch,
      clearRecentSearches,
      updateProfile,
      openDishDetail,
      closeDishDetail,
      openShareModal,
      closeShareModal,
      showToast,
      dismissToast,
      sendMessage,
      toggleReaction,
      startConversation,
      createGroupOrder,
      addDishToGroupOrder,
      updateGroupItemQty,
      removeGroupItem,
      simulateFriendGroupPick,
      placeDemoOrder,
    }),
    [
      hydrated,
      likedIds,
      savedIds,
      skippedIds,
      recentlyViewedIds,
      recentSearches,
      userProfile,
      conversations,
      groupOrder,
      orderHistory,
      activeDetailDish,
      shareTargetDish,
      toasts,
      typingConvId,
      toggleLike,
      toggleSave,
      recordSkip,
      resetSkips,
      recordViewed,
      addRecentSearch,
      clearRecentSearches,
      updateProfile,
      openDishDetail,
      closeDishDetail,
      openShareModal,
      closeShareModal,
      showToast,
      dismissToast,
      sendMessage,
      toggleReaction,
      startConversation,
      createGroupOrder,
      addDishToGroupOrder,
      updateGroupItemQty,
      removeGroupItem,
      simulateFriendGroupPick,
      placeDemoOrder,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return ctx;
}
