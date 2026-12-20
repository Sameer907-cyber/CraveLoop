export type CategoryFilter =
  | "All"
  | "Pizza"
  | "Burgers"
  | "Indian"
  | "Asian"
  | "Desserts"
  | "Drinks"
  | "Vegetarian";

export type DishCategory =
  | "Pizza"
  | "Burgers"
  | "Indian"
  | "Asian"
  | "Desserts"
  | "Drinks";

export type SpiceLevel = "mild" | "medium" | "hot";

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  rating: number;
  deliveryTime: string;
  area: string;
  tagline: string;
}

export interface Dish {
  id: string;
  slug: string;
  name: string;
  restaurantId: string;
  restaurantName: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  deliveryTime: string;
  shortHook: string;
  description: string;
  category: DishCategory;
  tags: string[];
  isVeg: boolean;
  spiceLevel: SpiceLevel;
  calories: string;
  ingredients: string[];
  image: string;
  likesCount: number;
  badge?: string;
}

export interface RankedDish extends Dish {
  recommendationReason: string;
  matchScore: number;
}

export interface CartItem {
  dish: Dish;
  quantity: number;
  addedBy?: string;
}

export interface ChatReaction {
  emoji: string;
  count: number;
  reactedByMe: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  sharedDishId?: string;
  reactions: ChatReaction[];
  isSystem?: boolean;
}

export interface Conversation {
  id: string;
  name: string;
  handle: string;
  initials: string;
  avatarColor: string;
  status: string;
  online: boolean;
  isGroup?: boolean;
  participants?: string[];
  messages: ChatMessage[];
}

export interface GroupParticipant {
  id: string;
  name: string;
  initials: string;
  color: string;
  status: "picking" | "ready";
}

export interface GroupOrderItem {
  id: string;
  dishId: string;
  addedBy: string;
  addedByColor: string;
  quantity: number;
}

export interface GroupOrderSession {
  id: string;
  title: string;
  host: string;
  active: boolean;
  participants: GroupParticipant[];
  items: GroupOrderItem[];
  createdAt: string;
}

export interface DemoAddress {
  id: string;
  label: string;
  line: string;
  eta: string;
}

export interface DemoOrder {
  id: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  taxes: number;
  total: number;
  address: string;
  paymentMethod: string;
  placedAt: string;
  eta: string;
  isGroupOrder?: boolean;
  participantsCount?: number;
}

export interface UserProfile {
  name: string;
  handle: string;
  location: string;
  bio: string;
  dietaryTags: string[];
  avoidSpicy: boolean;
  vegPriority: boolean;
}

export interface ToastMessage {
  id: string;
  message: string;
  subtext?: string;
  variant: "success" | "skip" | "info" | "share";
  actionLabel?: string;
  actionHref?: string;
}
