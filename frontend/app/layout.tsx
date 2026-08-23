import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import "./globals.css";

import { AuthProvider } from "@/features/auth/context/AuthContext";
import { CartProvider } from "@/features/cart/context/CartContext";
import { ThemeProvider } from "@/features/theme/context/ThemeContext";
import { LanguageProvider } from "@/features/i18n/context/LanguageContext";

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

/**
 * Runs before the first paint, so a returning dark-mode user never sees a
 * white flash while React hydrates. Kept as a raw string rather than a
 * component because it has to execute synchronously in <head>.
 *
 * Light is the default: only an explicitly stored "dark" turns the class on.
 * The key must match THEME_STORAGE_KEY in ThemeContext.
 */
const themeScript = `try{if(localStorage.getItem("jbm.theme")==="dark"){document.documentElement.classList.add("dark");document.documentElement.style.colorScheme="dark"}}catch(e){}try{var l=localStorage.getItem("jbm.lang");if(l==="hi"||l==="mr"){document.documentElement.lang=l}}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <LanguageProvider>
            <TooltipPrimitive.Provider delay={300} closeDelay={0}>
              <AuthProvider>
                <CartProvider>{children}</CartProvider>
              </AuthProvider>
            </TooltipPrimitive.Provider>
          </LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
