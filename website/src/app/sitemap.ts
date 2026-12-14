import type { MetadataRoute } from "next";
import { loadSite } from "@/lib/content";
import { LANG_TAGS, LANGS } from "@/lib/i18n";

const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
const alternates = (path: string) => ({
  languages: Object.fromEntries(LANGS.map((l) => [LANG_TAGS[l], `${base}/${l}${path}`])),
});

export default function sitemap(): MetadataRoute.Sitemap {
  return LANGS.flatMap((lang) => [
    { url: `${base}/${lang}`, changeFrequency: "weekly" as const, priority: 1, alternates: alternates("") },
    ...loadSite(lang).docs.map((d) => ({
      url: `${base}/${lang}/${d.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
      alternates: alternates(`/${d.slug}`),
    })),
  ]);
}
