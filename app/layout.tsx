import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Link from "next/link";
import { t } from "@/lib/i18n/en";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: t("app.title"),
  description: t("app.description"),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} antialiased`}>
      <body className="min-h-screen bg-slate-50 font-sans text-slate-900">
        <header className="border-b border-slate-200 bg-white">
          <nav className="mx-auto flex max-w-6xl flex-wrap items-center gap-6 px-4 py-3">
            <span className="text-lg font-bold">{t("app.title")}</span>
            <Link href="/" className="text-sm underline-offset-4 hover:underline">
              {t("nav.upload")}
            </Link>
            <Link href="/invoices" className="text-sm underline-offset-4 hover:underline">
              {t("nav.list")}
            </Link>
          </nav>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
