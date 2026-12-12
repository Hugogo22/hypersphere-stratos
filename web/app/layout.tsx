import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "La lettre dont tu es le héros",
  description: "Un feuilleton de papier, une lettre à la fois.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className="min-h-screen">
        <div className="avion" aria-hidden />
        <header className="mx-auto max-w-5xl px-5 py-5">
          <Link href="/" className="font-titre text-xl font-extrabold">La lettre dont tu es le héros</Link>
        </header>
        <main className="mx-auto max-w-5xl px-5 pb-20">{children}</main>
      </body>
    </html>
  );
}
