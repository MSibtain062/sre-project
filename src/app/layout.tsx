import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { RideMateProvider } from "@/context/RideMateContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { GlobalOverlays } from "@/components/GlobalOverlays";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "RIDE MATE — Ride Sharing & Carpool Matcher (Islamabad & Rawalpindi)",
  description:
    "Connect with verified students and office commuters across Islamabad and Rawalpindi. Affordable carpooling, route matching, and local demo booking workflows.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${plusJakartaSans.variable}`}
    >
      <body className="min-h-screen flex flex-col bg-canvas text-navy antialiased">
        <RideMateProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <GlobalOverlays />
        </RideMateProvider>
      </body>
    </html>
  );
}
