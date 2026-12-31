import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/partner$", "/partner/", "/account", "/dashboard", "/login", "/mfa", "/api"] }, sitemap: `${siteUrl()}/sitemap.xml` };
}
