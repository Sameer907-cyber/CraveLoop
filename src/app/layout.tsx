import type { Metadata } from "next";
import {
  Bricolage_Grotesque,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Navbar } from "@/components/Navbar";
import { BottomNav } from "@/components/BottomNav";
import { FoodDetailModal } from "@/components/FoodDetailModal";
import { ShareDishModal } from "@/components/ShareDishModal";
import { ToastContainer } from "@/components/ToastContainer";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["500", "700"],
});

export const metadata: Metadata = {
  title: "CraveLoop — Don't Search for Food. Scroll Into Cravings.",
  description:
    "Social-first 3D food discovery and group ordering prototype. Swipe reels-style dish cards, share cravings in chat, and order together.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${jakarta.variable} ${bricolage.variable} ${jetbrains.variable} h-full antialiased dark`}
    >
      <body className="min-h-full bg-[#07070A] text-zinc-100 flex flex-col selection:bg-[#FF5200] selection:text-white">
        <Providers>
          <Navbar />
          <main className="flex-1 pb-24 md:pb-10">{children}</main>
          <BottomNav />
          <FoodDetailModal />
          <ShareDishModal />
          <ToastContainer />
        </Providers>
      </body>
    </html>
  );
}
