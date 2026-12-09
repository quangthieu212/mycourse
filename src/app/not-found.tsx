import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Không tìm thấy trang" };

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md py-16 text-center">
      <p className="font-mono text-sm text-neutral-600 dark:text-neutral-400">404</p>
      <h1 className="mt-2 text-2xl font-bold">Không tìm thấy trang</h1>
      <p className="mt-3 text-neutral-600 dark:text-neutral-400">
        Đường dẫn này không tồn tại. Lộ trình có 18 bước và 365 ngày — hãy quay lại trang tổng quan
        hoặc bài học hôm nay.
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link
          href="/"
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800"
        >
          Về trang tổng quan
        </Link>
        <Link
          href="/today/"
          className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium hover:bg-neutral-100 dark:border-neutral-700 dark:hover:bg-neutral-800"
        >
          Bài học hôm nay
        </Link>
      </div>
    </div>
  );
}
