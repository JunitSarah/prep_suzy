import type { Metadata } from "next";
import { Figtree, Gabarito } from "next/font/google";
import "./globals.css";
import Nav from "@/components/Nav";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree" });
const gabarito = Gabarito({ subsets: ["latin"], variable: "--font-gabarito" });

export const metadata: Metadata = {
  title: "Prep Suzy",
  description: "Interview preparation practice",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${figtree.variable} ${gabarito.variable}`}>
      <body className="min-h-screen font-sans text-[17px] leading-normal">
        <Nav />
        <main>{children}</main>
      </body>
    </html>
  );
}
