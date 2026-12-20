# CraveLoop — 3D Social Food Discovery & Group Ordering

> **Don't search for food. Scroll into cravings.**

CraveLoop is a social-first food discovery and collaborative ordering hackathon prototype built with **Next.js (App Router)**, **React**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and **React Three Fiber (Three.js)**.

---

## Key Features

- **3D Interactive Food Hero (`ThreeDHero`)**: Real-time Three.js / React Three Fiber canvas with alpha-cutout studio food photography (burger, pizza slice, sushi, peri-peri fries, cold coffee), glowing 3D orbital rings, ambient spice embers, cursor-follow parallax, and automatic WebGL-to-CSS-3D fallback.
- **Reels-Style Swipe Discovery Deck (`/discover`)**:
  - Touch & desktop mouse drag physics (`SwipeDeck` + `FoodCard`) with layered 3D card depth.
  - Swipe right (`ADD TO CRAVINGS`) to add directly to cart; swipe left (`NOT TODAY`) to skip & tune taste signals.
  - Keyboard shortcuts (`←` Skip, `→` Add, `Z` Rewind) + Grid Feed toggle.
- **Dish Detail Experience (`FoodDetailModal`)**: Tap any card anywhere in the app for ingredients, veg/non-veg badge, spice level, calories, quantity selector, save bookmark, and direct cart/chat sharing.
- **Social Food Chat & Group Ordering (`/chat`)**:
  - Interactive messaging with **Aarav**, **Riya**, **Kabir**, **Friday Craving Squad**, and **New Chat** creation.
  - Drop interactive dish cards directly into chat, react with emojis, add shared dishes straight to cart, and receive simulated friend replies.
  - **Order Together (`GroupOrder`)**: Create a live squad session, see per-participant item attribution (`Added by Aarav`, `Added by Riya`), simulate friend picks, view split totals, and sync directly into Checkout.
- **For Your Cravings Personalisation**: Transparent local preference scoring (`src/lib/personalization.ts`) that adapts rankings based on likes, saves, skips, vegetarian priority, and spice preference.
- **Search (`/search`)**, **Cart & Demo Checkout (`/cart`)**, and **Profile (`/profile`)** persisted across page reloads with `localStorage`.

> **Prototype Notice:** All restaurants, dishes, chats, group sessions, and checkout confirmations run on local demo state and `localStorage`. No real payments or external restaurant dispatches occur.

---

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build Check

```bash
npm run lint
npm run build
npm start
```

---

## Deploying to Vercel

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Keep the default **Next.js** framework preset (`npm run build`).
4. No environment variables or API keys are required—click **Deploy** for a live public URL.
