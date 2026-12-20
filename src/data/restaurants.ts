import { DemoAddress, Restaurant } from "@/types";

export const RESTAURANTS: Restaurant[] = [
  {
    id: "ovencraft-kitchen",
    name: "OvenCraft Artisan Pizzeria",
    cuisine: "Wood-Fired Pizza & Italian",
    rating: 4.8,
    deliveryTime: "24 mins",
    area: "Indiranagar 100ft Rd",
    tagline: "48-hour sourdough crusts & molten cheese pulls",
  },
  {
    id: "smash-and-stack",
    name: "Smash & Stack Burger Lab",
    cuisine: "Gourmet Smash Burgers & Sides",
    rating: 4.7,
    deliveryTime: "20 mins",
    area: "Koramangala 4th Block",
    tagline: "Lacy-edged seared patties & brioche magic",
  },
  {
    id: "biryani-darbar",
    name: "Royal Handi Biryani Co.",
    cuisine: "Hyderabadi & North Indian",
    rating: 4.9,
    deliveryTime: "28 mins",
    area: "HAL 2nd Stage",
    tagline: "Slow-cooked dum handis sealed in tradition",
  },
  {
    id: "kuro-omakase",
    name: "Kuro Street Omakase",
    cuisine: "Japanese, Ramen & Dumplings",
    rating: 4.8,
    deliveryTime: "26 mins",
    area: "Lavelle Road",
    tagline: "Midnight Tokyo energy in every bowl and roll",
  },
  {
    id: "taco-barrio",
    name: "Barrio Cantina & Grill",
    cuisine: "Modern Mexican Street",
    rating: 4.6,
    deliveryTime: "22 mins",
    area: "Indiranagar 12th Main",
    tagline: "Slow-braised birria & queso-drenched crunch",
  },
  {
    id: "bombay-tandoor",
    name: "Charcoal & Copper Kitchen",
    cuisine: "Tandoori & Creamy Curries",
    rating: 4.8,
    deliveryTime: "25 mins",
    area: "Domlur Flyover",
    tagline: "Smoky bhatti grills & velvety makhani gravies",
  },
  {
    id: "velvet-crumb",
    name: "Velvet Crumb Patisserie",
    cuisine: "Artisan Desserts & Brunch",
    rating: 4.9,
    deliveryTime: "18 mins",
    area: "Church Street",
    tagline: "Molten cocoa, whipped ricotta & warm syrups",
  },
  {
    id: "roast-and-pour",
    name: "Roast & Pour Espresso Lab",
    cuisine: "Specialty Cold Brew & Coolers",
    rating: 4.7,
    deliveryTime: "15 mins",
    area: "Indiranagar CMH Rd",
    tagline: "18-hour cold steep & sparkling botanical fizz",
  },
];

export const DEMO_LOCATIONS: string[] = [
  "Indiranagar, Bengaluru",
  "Koramangala 4th Block",
  "Bandra West, Mumbai",
  "Hauz Khas, New Delhi",
];

export const DEMO_ADDRESSES: DemoAddress[] = [
  {
    id: "addr-home",
    label: "Home · Indiranagar",
    line: "402, Skylight Lofts, 100 Feet Rd, Indiranagar, Bengaluru",
    eta: "22–26 mins",
  },
  {
    id: "addr-work",
    label: "Studio · Koramangala",
    line: "3rd Floor, Brickhouse Co-Work, 4th Block, Koramangala",
    eta: "25–30 mins",
  },
  {
    id: "addr-squad",
    label: "Aarav's Terrace · HSR",
    line: "18, 27th Main Rd, Sector 1, HSR Layout, Bengaluru",
    eta: "28–34 mins",
  },
];
