
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, DM_Serif_Display } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import PWARegister from "@/components/PWARegister";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const editorial = DM_Serif_Display({
  variable: "--font-editorial",
  weight: "400",
  subsets: ["latin"],
});

const siteUrl = "https://klyvortech.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "KLYVOR — Beyond What's Possible",
    template: "%s | KLYVOR",
  },
  description:
    "Manage projects, clients, tasks, documents, proposals, invoices and professional operations in one connected workspace.",
  applicationName: "KLYVOR",
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "KLYVOR",
    title: "KLYVOR — Your work, connected.",
    description:
      "One professional workspace for projects, clients and business operations.",
    locale: "en_US",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "KLYVOR — Your work, connected.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "KLYVOR — Your work, connected.",
    description:
      "One professional workspace for projects, clients and business operations.",
    images: ["/og-image.png"],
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
  themeColor: "#FAF9F6",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${editorial.variable} antialiased bg-background text-foreground`}
      >
        <PWARegister />
        {children}
        <Toaster theme="light" position="bottom-right" />
      </body>
    </html>
  );
}
