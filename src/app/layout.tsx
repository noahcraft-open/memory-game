import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "Memory Card Game - Free Online Memory Matching Game",
  description: "Play the classic memory card matching game online for free! Train your brain with this fun card-flipping puzzle. Match pairs of emoji cards across 3 difficulty levels. No download required - play instantly in your browser.",
  keywords: "memory game, card matching game, brain training, puzzle game, emoji cards, concentration game, free online game",
  openGraph: {
    title: "Memory Card Game - Free Online Memory Matching Game",
    description: "Play the classic memory card matching game online for free! Train your brain with this fun card-flipping puzzle.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5465424458531466"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      </head>
      <body className="bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 min-h-screen">
        {children}
      </body>
    </html>
  );
}
