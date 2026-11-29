import type { Metadata } from "next";
import localFont from "next/font/local";
import { JetBrains_Mono } from "next/font/google";
import Navbar from "../components/Navbar";
import { ThemeProvider } from "../components/ThemeProvider";
import "./globals.css";

const lomaputta = localFont({
  src: [
    {
      path: "../public/fonts/Lomaputta.ttf",
      weight: "400",
      style: "normal",
    },
    {
      path: "../public/fonts/Lomaputta-Bold.ttf",
      weight: "700",
      style: "normal",
    },
  ],
  variable: "--font-lomaputta",
  display: "swap",
});

const monoFont = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kittichai Raksawong | jrKitt",
  description:
    "Personal website & blog by Kittichai Raksawong (@jrKitt) - Full Stack Developer.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("theme");var p=window.matchMedia("(prefers-color-scheme: dark)").matches;if(t==="dark"||(!t&&p)){document.documentElement.classList.add("dark")}else{document.documentElement.classList.remove("dark")}}catch(e){}})()`,
          }}
        />
      </head>
      <body
        className={`${lomaputta.variable} ${monoFont.variable} antialiased selection:bg-sky-500/20 selection:text-sky-900 dark:selection:text-sky-200`}
        style={{ fontFamily: "var(--font-lomaputta), 'Lomaputta', sans-serif" }}
      >
        <ThemeProvider>
          <Navbar />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
