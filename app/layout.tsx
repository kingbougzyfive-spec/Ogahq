import type { Metadata } from "next";
import Link from "next/link";
import { siteUrl } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = { metadataBase: new URL(siteUrl()), title: "Ogahq", description: "Nigerian property discovery with clear verification information." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-NG">
      <body>
        <header className="mx-auto flex max-w-3xl justify-between border-b border-line px-6 py-4">
          <Link href="/" className="font-semibold">Ogahq</Link>
          <nav className="flex gap-4 text-accent"><Link href="/find-property">Find me a property</Link><Link href="/dashboard" prefetch={false}>My account</Link></nav>
        </header>
        {children}
        <footer className="mx-auto flex max-w-3xl gap-6 px-6 py-8 text-muted"><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></footer>
      </body>
    </html>
  );
}
