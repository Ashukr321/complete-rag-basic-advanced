import { notFound } from "next/navigation";
import DocsShell from "@/components/DocsShell";
import { loadSite } from "@/lib/content";
import { LANGS, STRINGS, isLang } from "@/lib/i18n";

export const dynamicParams = false;

export function generateStaticParams() {
  return LANGS.map((lang) => ({ lang }));
}

export default async function DocsLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const nav = loadSite(lang).categories.map((c) => ({
    slug: c.slug,
    title: c.title,
    docs: c.docs.map((d) => ({ slug: d.slug, title: d.title, group: d.group })),
  }));
  return (
    <DocsShell lang={lang} nav={nav} strings={STRINGS[lang]}>
      {children}
    </DocsShell>
  );
}
