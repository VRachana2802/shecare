// app/layout.tsx
import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans, Syne } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/shared/Providers";
import { Toaster } from "@/components/ui/Toaster";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-dm-sans",
});

const syne = Syne({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-syne",
});

export const metadata: Metadata = {
  title: { default: "SheCare — Protecting Her. Empowering Her.", template: "%s | SheCare" },
  description: "An all-in-one platform for women's safety, wellness, emergency support, trusted travel, and care.",
  keywords: ["women safety", "SOS alert", "women wellness", "safe rides", "period tracker"],
  authors: [{ name: "SheCare Technologies" }],
  manifest: "/manifest.json",
  icons: { icon: "/icon.svg", apple: "/apple-touch-icon.png" },
  openGraph: {
    title: "SheCare — Protecting Her. Empowering Her.",
    description: "The world's most trusted platform for women's safety and wellness.",
    type: "website",
    siteName: "SheCare",
  },
};

export const viewport: Viewport = {
  themeColor: "#7c3aed",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${cormorant.variable} ${dmSans.variable} ${syne.variable}`} suppressHydrationWarning>
      <body className="font-dm-sans bg-navy text-white antialiased">
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  );
}
