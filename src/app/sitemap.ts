import type { MetadataRoute } from "next";
import { nav, site } from "@/content";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", ...nav.map((n) => n.href)].map((p) => ({ url: site.url + p }));
}
