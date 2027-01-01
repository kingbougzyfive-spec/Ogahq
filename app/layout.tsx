import type { Metadata } from "next";
import Link from "next/link";
import { siteUrl } from "@/lib/site";
import ThemeToggle from "./theme-toggle";
import "./globals.css";

export const metadata: Metadata = { metadataBase: new URL(siteUrl()), title: "Ogahq | Nigerian property with clear checks", description: "Buy, rent and find land or commercial property in Nigeria, and see what has been checked on each listing." };

const nav = [["Buy", "/buy"], ["Rent", "/rent"], ["Land", "/land"], ["Commercial", "/commercial"], ["Cities", "/areas"], ["How it works", "/how-it-works"], ["Tools", "/tools"], ["Professionals", "/professionals"], ["Guides", "/guides"], ["Diaspora", "/diaspora"]];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: `try{var t=localStorage.getItem("theme");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}` }} /></head>
      <body>
        <header className="glass sticky top-2 z-10 mx-2 mt-2 flex flex-wrap items-center justify-between gap-3 px-5 py-3 md:mx-auto md:max-w-5xl">
          <Link href="/" className="text-xl font-bold text-accent">Ogahq</Link>
          <nav className="order-last flex w-full gap-5 overflow-x-auto whitespace-nowrap text-sm md:order-none md:w-auto">{nav.map(([label, href]) => <Link key={label} href={href}>{label}</Link>)}</nav>
          <ThemeToggle />
          <Link href="/dashboard" prefetch={false} className="rounded-full bg-accent px-4 py-2 text-sm text-paper">Sign in</Link>
        </header>
        {children}
        {process.env.CONTACT_WHATSAPP && <a href={`https://wa.me/${process.env.CONTACT_WHATSAPP.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="fixed bottom-4 right-4 z-20 rounded-full bg-accent px-5 py-3 font-semibold text-paper shadow-lg">WhatsApp us</a>}
        <footer className="glass mx-auto my-8 flex max-w-5xl flex-wrap gap-6 px-6 py-6 text-sm">
          <strong>Ogahq</strong>
          <Link href="/find-property">Find me a property</Link><Link href="/register">Create account</Link><Link href="/about">About</Link><Link href="/partners">Partners</Link><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link>
          <Link href="/admin" prefetch={false}>Staff sign in</Link>
        </footer>
      </body>
    </html>
  );
}
