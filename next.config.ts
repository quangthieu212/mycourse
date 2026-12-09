import type { NextConfig } from "next";

// Khi deploy lên GitHub Pages dạng project site (https://<user>.github.io/<repo>/),
// đặt NEXT_PUBLIC_BASE_PATH=/<repo> lúc build. Để trống khi chạy ở tên miền gốc.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || undefined;

const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,
  basePath,
  images: { unoptimized: true },
};

export default nextConfig;
