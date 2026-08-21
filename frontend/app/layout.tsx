import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import "./globals.css";

import { AuthProvider } from "@/features/auth/context/AuthContext";
import { CartProvider } from "@/features/cart/context/CartContext";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "JBM Buildcare Products",
  description: "Official Website of JBM Buildcare Products",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-32.png", type: "image/png", sizes: "32x32" },
      { url: "/favicon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/favicon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: "/favicon-180.png", sizes: "180x180" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <TooltipPrimitive.Provider delay={300} closeDelay={0}>
          <AuthProvider>
            <CartProvider>{children}</CartProvider>
          </AuthProvider>
        </TooltipPrimitive.Provider>
      </body>
    </html>
  );
}
