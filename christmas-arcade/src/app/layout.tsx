import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import { Header } from "@/components/ui/Header";
import { Footer } from "@/components/ui/Footer";
import { Snowfall } from "@/components/ui/Snowfall";
import { ChristmasDecorations } from "@/components/ui/ChristmasDecorations";
import { soundManager } from "@/lib/sound";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Christmas Classroom Arcade 2026",
  description: "Interactive Christmas gaming arcade for classroom celebrations",
};

export const dynamic = 'force-dynamic';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              // Prevent pull-to-refresh and overscroll on touch devices
              document.addEventListener('touchmove', function(e) {
                if (e.touches.length > 1) e.preventDefault();
              }, { passive: false });
              
              // Prevent zoom on double tap
              let lastTouchEnd = 0;
              document.addEventListener('touchend', function(e) {
                const now = Date.now();
                if (now - lastTouchEnd <= 300) e.preventDefault();
                lastTouchEnd = now;
              }, { passive: false });
            `,
          }}
        />
      </head>
      <body className="min-h-screen flex flex-col bg-gray-50 touch-action-none">
        <AppProvider>
          {/* Initialize sound on first user interaction */}
          <script
            dangerouslySetInnerHTML={{
              __html: `
                document.addEventListener('click', function initSound() {
                  const soundManager = require('@/lib/sound').soundManager;
                  soundManager.init();
                  document.removeEventListener('click', initSound);
                }, { once: true });
                document.addEventListener('touchstart', function initSound() {
                  const soundManager = require('@/lib/sound').soundManager;
                  soundManager.init();
                  document.removeEventListener('touchstart', initSound);
                }, { once: true });
              `,
            }}
          />
          
          <Snowfall count={100} />
          <ChristmasDecorations />
          
          <Header />
          
          <main className="flex-1 flex flex-col">
            {children}
          </main>
          
          <Footer />
        </AppProvider>
      </body>
    </html>
  );
}