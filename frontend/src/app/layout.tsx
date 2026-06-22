import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import { AuthProvider } from "../context/AuthContext";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap"
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap"
});

export const metadata: Metadata = {
  title: "TravelCopilot AI | Plan Smarter. Travel Better.",
  description: "AI-powered travel planning with personalized itineraries, budget estimation, hotel recommendations, local insights, and AI-powered trip optimization.",
  keywords: ["AI travel planner", "itinerary generator", "smart travel agent", "budget estimator", "travel scams prevention"],
  authors: [{ name: "TravelCopilot Team" }],
  openGraph: {
    title: "TravelCopilot AI - AI-Powered Travel Planner",
    description: "Generate tailored day-by-day itineraries, track walking fatigue, find hotels, and modify plans instantly with our custom Multi-Agent Copilot.",
    type: "website"
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${outfit.variable} dark h-full antialiased`}
    >
      <body className="font-sans min-h-full flex flex-col bg-[#020617] text-slate-100 selection:bg-purple-600/30 selection:text-purple-300">
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                const originalWarn = console.warn;
                console.warn = function(...args) {
                  if (args[0] && typeof args[0] === 'string' && (
                    args[0].includes('THREE.Clock') || 
                    args[0].includes('THREE.WebGLRenderer: Context Lost')
                  )) {
                    return;
                  }
                  originalWarn.apply(console, args);
                };
              })();
            `
          }}
        />
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
