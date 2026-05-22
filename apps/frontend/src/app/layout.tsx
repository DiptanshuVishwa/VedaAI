import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Sidebar from "../components/Sidebar";
import ProgressStepper from "../components/ProgressStepper";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "VedaAI — AI Assessment Creator Platform",
  description: "Generate structured, professional multi-page exam question papers with corresponding Answer Keys using Gemini 2.5 Flash and real-time BullMQ background workers.",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full bg-zinc-950 dark">
      <body className={`${geistSans.variable} ${geistMono.variable} min-h-full text-zinc-100 flex`}>
        {/* Sidebar */}
        <Sidebar />

        {/* Global websocket loading stepper overlay */}
        <ProgressStepper />

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 lg:pl-64 pt-16 lg:pt-0 transition-all duration-300">
          <div className="max-w-7xl mx-auto p-4 md:p-8 lg:p-10">
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}
