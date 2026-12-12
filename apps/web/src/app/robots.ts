import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/api/",
          "/scim/",
          "/shared/",
          "/dashboard",
          "/projects",
          "/reports",
          "/downloads",
          "/evidence",
          "/compliance",
          "/audit",
          "/settings",
          "/team",
          "/inbox",
          "/onboarding",
          "/login",
          "/logout",
          "/forgot-password",
          "/reset-password",
          "/invite",
          "/checkout",
          "/thanks",
          "/embed/",
          "/field",
          "/collect/",
          "/add/",
          "/feedback/",
          "/welcome",
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
