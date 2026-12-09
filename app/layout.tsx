
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import PWARegister from "@/components/PWARegister";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const siteUrl = "https://klyvortech.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "KLYVOR — Beyond What's Possible",
    template: "%s | KLYVOR",
  },
  description:
    "Your professional world, connected. Manage projects, clients, tasks, documents, finances and more in one powerful workspace. KLYVOR — Beyond What's Possible.",
  applicationName: "KLYVOR",
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "KLYVOR",
    title: "KLYVOR — Beyond What's Possible",
    description:
      "One connected workspace for your projects, clients, documents and professional tools. Bring your work together and move forward.",
    locale: "en_US",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "KLYVOR — Beyond What's Possible",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "KLYVOR — Beyond What's Possible",
    description:
      "Your professional world, connected. One powerful workspace for everything you do.",
    images: ["/opengraph-image"],
  },
  manifest: "/manifest.json",
  icons: {
    icon: "/app-icon.png",
    apple: "/app-icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "KLYVOR",
  },
};

export const viewport: Viewport = {
  themeColor: "#0B1020",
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
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}>
        <PWARegister />
        {children}
        <Toaster theme="dark" position="bottom-right" />
      </body>
    </html>
  );
}
