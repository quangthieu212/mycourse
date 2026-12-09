import type { MetadataRoute } from "next";

export const dynamic = "force-static";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Lộ trình AI Engineer 2027",
    short_name: "AI Roadmap",
    description: "Theo dõi lộ trình 18 bước, 365 ngày để trở thành AI Engineer.",
    lang: "vi",
    start_url: `${base}/today/`,
    scope: `${base}/`,
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#047857",
    icons: [{ src: `${base}/favicon.ico`, sizes: "any", type: "image/x-icon" }],
  };
}
