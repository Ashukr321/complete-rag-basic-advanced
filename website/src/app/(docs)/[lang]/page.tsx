import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { loadSite } from "@/lib/content";
import { LANG_TAGS, LANGS, SITE_NAME, STRINGS, isLang } from "@/lib/i18n";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  return {
    title: { absolute: SITE_NAME },
    description: STRINGS[lang].description,
    alternates: {
      canonical: `/${lang}`,
      languages: { ...Object.fromEntries(LANGS.map((l) => [LANG_TAGS[l], `/${l}`])), "x-default": "/en" },
    },
    openGraph: { url: `/${lang}`, description: STRINGS[lang].description },
  };
}

export default async function Home({ params }: Props) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const { docs, categories } = loadSite(lang);
  const s = STRINGS[lang];

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      <section>
        <span className="inline-flex rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
          {docs.length} {s.topics} · {categories.length} {s.categories}
        </span>
        <h1 className="mt-5 text-4xl font-bold tracking-tight sm:text-5xl">{SITE_NAME}</h1>
        <p className="mt-4 max-w-2xl text-lg text-zinc-600 dark:text-zinc-400">{s.description}</p>
        <Link
          href={`/${lang}/${docs[0].slug}`}
          className="mt-7 inline-flex items-center gap-2 rounded-md bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {s.startReading}
          <ArrowRight className="size-4" />
        </Link>
      </section>

      {/* Same file the repo README shows, served from the repo by the /content route. */}
      {/* eslint-disable-next-line @next/next/no-img-element -- static SVG, no optimisation needed */}
      <img
        src="/content/assets/banner.svg"
        alt=""
        width={1280}
        height={400}
        className="mt-10 h-auto w-full rounded-2xl shadow-2xl shadow-violet-950/30"
      />

      <section className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div
            key={cat.slug}
            className="rounded-xl border border-zinc-200 bg-zinc-50/50 p-5 dark:border-zinc-800 dark:bg-zinc-900/40"
          >
            <h2 className="font-semibold">{cat.title}</h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              {cat.docs.map((d) => (
                <li key={d.slug}>
                  <Link
                    href={`/${lang}/${d.slug}`}
                    className="text-zinc-600 hover:text-violet-600 dark:text-zinc-400 dark:hover:text-violet-400"
                  >
                    {d.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}
