import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Link from "next/link";
import { ThemeToggle } from "@/components/ThemeToggle";
import { THEME_INIT_SCRIPT } from "@/lib/theme-script";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin", "vietnamese"],
});

export const metadata: Metadata = {
  title: { default: "Lộ trình AI Engineer 2027", template: "%s · Lộ trình AI Engineer" },
  description: "Theo dõi lộ trình 18 bước, 365 ngày để trở thành AI Engineer.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className={`${inter.variable} antialiased`}>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-emerald-600 focus:px-3 focus:py-2 focus:text-white"
        >
          Bỏ qua tới nội dung
        </a>
        <header className="border-b border-neutral-200 dark:border-neutral-800">
          <nav
            aria-label="Chính"
            className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3 text-sm"
          >
            <Link href="/" className="font-semibold">
              AI Engineer 2027
            </Link>
            <Link href="/" className="text-neutral-600 hover:underline dark:text-neutral-400">
              Lộ trình
            </Link>
            <Link href="/today/" className="text-neutral-600 hover:underline dark:text-neutral-400">
              Hôm nay
            </Link>
            <Link
              href="/calendar/"
              className="text-neutral-600 hover:underline dark:text-neutral-400"
            >
              Lịch
            </Link>
            <Link
              href="/progress/"
              className="text-neutral-600 hover:underline dark:text-neutral-400"
            >
              Tiến độ
            </Link>
            <Link
              href="/settings/"
              className="text-neutral-600 hover:underline dark:text-neutral-400"
            >
              Cài đặt
            </Link>
            <div className="ml-auto">
              <ThemeToggle />
            </div>
          </nav>
        </header>
        <main id="main" className="mx-auto max-w-5xl px-4 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
