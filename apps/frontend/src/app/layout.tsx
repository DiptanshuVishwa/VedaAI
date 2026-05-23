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
  description:
    "Generate structured, professional multi-page exam question papers with corresponding Answer Keys using Gemini 2.5 Flash and real-time BullMQ background workers.",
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
    <html lang="en" className="h-full">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-full bg-zinc-100 text-zinc-900`}
      >
        <div className="relative flex min-h-screen">
          <Sidebar />

          <ProgressStepper />

          {/* Main content — offset for floating sidebar on desktop, mobile header + bottom nav */}
          <div className="flex flex-1 flex-col min-w-0 w-full lg:pl-[calc(17rem+2.5rem)] pt-[4.25rem] pb-[5.5rem] lg:pt-6 lg:pb-6 lg:pr-6">
            <main className="flex-1 min-h-0 px-4 sm:px-5 lg:px-0">
              <div className="h-full min-h-[calc(100vh-7rem)] lg:min-h-[calc(100vh-3rem)] rounded-2xl lg:rounded-3xl bg-white border border-zinc-200/80 shadow-[0_1px_3px_rgba(0,0,0,0.04),0_8px_24px_-4px_rgba(0,0,0,0.06)]">
                <div className="max-w-7xl mx-auto p-5 sm:p-6 md:p-8 lg:p-10">
                  {children}
                </div>
              </div>
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
