import type { Metadata, Viewport } from "next";
import { Geist_Mono, Manrope } from "next/font/google";

import { ThemeProvider } from "@/components/theme-provider";

import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "War Room, an incident room where the agent shows its work",
    template: "%s · War Room",
  },
  description:
    "An incident workspace where humans and an agent share one timeline. The agent cites what it read and asks before it acts.",
  applicationName: "War Room",
  icons: {
    icon: "/icon.svg",
  },
};

export const viewport: Viewport = {
  colorScheme: "dark light",
  themeColor: "#000000",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${manrope.variable} ${geistMono.variable}`}
    >
      <body className="bg-background text-foreground antialiased">
        <ThemeProvider
          attribute={["data-theme", "class"]}
          defaultTheme="dark"
          enableSystem={false}
          storageKey="wr-theme"
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
