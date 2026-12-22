import type { Metadata, Viewport } from "next";
import { Fraunces, Noto_Sans_SC, Noto_Sans_Thai, Noto_Serif_SC, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { PwaProvider } from "@/components/PwaProvider";

const thai = Noto_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-thai",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-jakarta",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-fraunces",
});

const zhSans = Noto_Sans_SC({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-zh-sans",
  preload: false,
});

const zhSerif = Noto_Serif_SC({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-zh-serif",
  preload: false,
});

export const viewport: Viewport = {
  themeColor: "#15803d",
};

export const metadata: Metadata = {
  title: {
    default: "LinguaMaster — English & Mandarin Learning Platform",
    template: "%s | LinguaMaster",
  },
  description:
    "Open-data English & Mandarin Chinese learning platform for Thai learners: American IPA stress maps, Tone Pitch Lab, Tone Sandhi coach, Hanzi radical graph, Minimal Pairs ear training, and SM-2 SRS.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="th"
      className={`${thai.variable} ${jakarta.variable} ${fraunces.variable} ${zhSans.variable} ${zhSerif.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen font-sans antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-accent-btn focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-white"
        >
          ข้ามไปยังเนื้อหาหลัก
        </a>
        <Navbar />
        <PwaProvider />
        <main id="main-content" className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
          {children}
        </main>
        <footer className="mt-16 border-t border-line py-8 text-center text-xs text-muted">
          <div className="mx-auto max-w-6xl space-y-1 px-4">
            <p className="font-semibold text-ink">LinguaMaster — Open-License Full-Stack Language Learning</p>
            <p>
              Data credits: CC-CEDICT &amp; CC-CPLUSDICT Thai (CC BY-SA 4.0) · Webster 1913 &amp; CMUdict (Public Domain) ·
              Thai Wiktionary via Kaikki (CC BY-SA 4.0) · Tatoeba (CC BY 2.0 FR) · Make Me a Hanzi (Open License)
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
