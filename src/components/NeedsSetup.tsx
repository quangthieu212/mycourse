import Link from "next/link";

export function LoadingBlock() {
  return (
    <div
      aria-busy="true"
      className="h-64 animate-pulse rounded-xl bg-neutral-100 dark:bg-neutral-900"
    />
  );
}

export function NeedsSetup() {
  return (
    <p
      role="status"
      className="rounded-xl bg-sky-50 p-4 text-sky-900 dark:bg-sky-950 dark:text-sky-100"
    >
      {"Bạn chưa chọn ngày bắt đầu. "}
      <Link href="/today/" className="font-medium underline">
        Thiết lập lộ trình
      </Link>
    </p>
  );
}
