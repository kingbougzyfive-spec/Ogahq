import type { Metadata } from "next";
import Link from "next/link";
import { siteUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = { metadataBase: new URL(siteUrl()), title: "Ogahq | Nigerian property with clear checks", description: "Buy, rent and find land or commercial property in Nigeria, and see what has been checked on each listing." };

const nav = [["Buy", "/?type=buy#listings"], ["Rent", "/?type=rent#listings"], ["Land", "/?type=land#listings"], ["Commercial", "/?type=commercial#listings"], ["How it works", "/#passport"], ["Partners", "/#partners"], ["Diaspora", "/#diaspora"]];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG">
      <body>
        <header className="glass sticky top-2 z-10 mx-2 mt-2 flex flex-wrap items-center justify-between gap-3 px-5 py-3 md:mx-auto md:max-w-5xl">
          <Link href="/" className="text-xl font-bold text-accent">Ogahq</Link>
          <nav className="order-last flex w-full gap-5 overflow-x-auto whitespace-nowrap text-sm md:order-none md:w-auto">{nav.map(([label, href]) => <Link key={label} href={href}>{label}</Link>)}</nav>
          <Link href="/dashboard" prefetch={false} className="rounded-full bg-accent px-4 py-2 text-sm text-paper">Sign in</Link>
        </header>
        {children}
        <footer className="glass mx-auto my-8 flex max-w-5xl flex-wrap gap-6 px-6 py-6 text-sm">
          <strong>Ogahq</strong>
          <Link href="/find-property">Find me a property</Link><Link href="/register">Create account</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link>
          <Link href="/admin" prefetch={false}>Staff sign in</Link>
        </footer>
      </body>
    </html>
  );
}
