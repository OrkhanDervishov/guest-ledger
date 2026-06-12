import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { BookOpenCheck, Search } from "lucide-react";
import Link from "next/link";
import "./globals.css";
import { AuthNav } from "@/components/auth-nav";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Quest Ledger",
  description: "Manual quest tracker and quest knowledge platform for RPG and MMORPG players."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
            <Link href="/" className="flex items-center gap-2 text-lg font-bold text-ink">
              <BookOpenCheck className="h-6 w-6 text-brand" />
              Quest Ledger
            </Link>
            <nav className="hidden items-center gap-1 md:flex">
              <Link className="rounded-md px-3 py-2 text-sm font-medium hover:bg-panel" href="/games">
                Games
              </Link>
              <Link className="rounded-md px-3 py-2 text-sm font-medium hover:bg-panel" href="/quests">
                Quests
              </Link>
              <Link className="rounded-md px-3 py-2 text-sm font-medium hover:bg-panel" href="/history">
                History
              </Link>
              <Link className="rounded-md px-3 py-2 text-sm font-medium hover:bg-panel" href="/search">
                <Search className="h-4 w-4" />
              </Link>
              <Link className="rounded-md px-3 py-2 text-sm font-medium hover:bg-panel" href="/admin">
                Admin
              </Link>
            </nav>
            <AuthNav />
          </div>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
