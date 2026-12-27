import type { Metadata } from "next";
import { Nunito, Press_Start_2P } from "next/font/google";
import Nav from "@/components/Nav";
import "./globals.css";

const display = Press_Start_2P({ subsets: ["latin"], weight: "400", variable: "--font-display" });
const body = Nunito({ subsets: ["latin"], weight: ["400", "700", "800", "900"], variable: "--font-body" });

export const metadata: Metadata = {
  title: "Commit Critter — your GitHub profile pet",
  description: "Enter a GitHub username and hatch a pixel pet that lives off your commits, streaks and stars.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <Nav />
        <main className="mx-auto w-full max-w-6xl px-4 pb-16">{children}</main>
        <footer className="mx-auto w-full max-w-6xl px-4 pb-10 text-center text-sm font-bold text-[#6b6585]">
          Commit Critter · public GitHub data only · no token, no tracking, pets live in your browser
        </footer>
      </body>
    </html>
  );
}
