// The layout wraps every page: it loads the fonts and the global styles once.
import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Dat-A Venture",
  description: "Learn data analysis by doing the job: join SoulMart, solve real data missions, earn XP and get promoted.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${spaceGrotesk.variable} h-full antialiased`}>
      <body className="aq-grid min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
