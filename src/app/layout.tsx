import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import Providers from "@/components/Providers";
import "@/styles/globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "hiredbymorning — AI Resume Intelligence Platform",
    template: "%s | hiredbymorning",
  },
  description:
    "Beat ATS systems with AI-powered resume scoring, tailoring, and job search intelligence. Get your free ATS score in 60 seconds.",
  keywords: [
    "ATS score",
    "resume optimizer",
    "AI resume",
    "job search",
    "resume tailoring",
    "ATS friendly resume",
    "resume scanner",
    "India jobs",
  ],
  authors: [{ name: "hiredbymorning" }],
  openGraph: {
    title: "hiredbymorning — AI Resume Intelligence Platform",
    description: "Beat ATS systems with AI-powered resume scoring, tailoring, and job search intelligence.",
    url: "https://hiredbymorning.com",
    siteName: "hiredbymorning",
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "hiredbymorning — AI Resume Intelligence Platform",
    description: "Beat ATS systems with AI-powered resume scoring, tailoring, and job search intelligence.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#0A0A0F",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body className="bg-bg-primary text-text-primary font-sans antialiased overflow-x-hidden">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
