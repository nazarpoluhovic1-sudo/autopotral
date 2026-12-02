import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://autoportal.ua";
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/cabinet", "/login", "/registration", "/search", "/api/"] }], sitemap: `${base}/sitemap.xml` };
}
