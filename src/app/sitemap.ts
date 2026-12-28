import type { MetadataRoute } from "next";
import { nav } from "@/content";
import { origin } from "@/lib/origin";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", ...nav.map((n) => n.href)].map((p) => ({ url: origin + p }));
}
