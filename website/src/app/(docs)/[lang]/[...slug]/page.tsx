import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight, Maximize2 } from "lucide-react";
import Markdown from "@/components/Markdown";
import { getDoc, loadSite } from "@/lib/content";
import { LANG_TAGS, LANGS, SITE_NAME, STRINGS, isLang } from "@/lib/i18n";

type Props = { params: Promise<{ lang: string; slug: string[] }> };

export const dynamicParams = false;

export function generateStaticParams({ params }: { params: { lang: string } }) {
  return isLang(params.lang) ? loadSite(params.lang).docs.map((d) => ({ slug: d.slug.split("/") })) : [];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const doc = isLang(lang) ? getDoc(lang, slug.join("/")) : undefined;
  if (!doc) return {};
  const title = `${doc.title} — ${doc.category.title}`;
  const url = `/${lang}/${doc.slug}`;
  return {
    title,
    description: doc.description,
    alternates: {
      canonical: url,
      languages: {
        ...Object.fromEntries(LANGS.map((l) => [LANG_TAGS[l], `/${l}/${doc.slug}`])),
        "x-default": `/en/${doc.slug}`,
      },
    },
    openGraph: { type: "article", title, description: doc.description, url, section: doc.category.title },
  };
}

export default async function DocPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isLang(lang)) notFound();
  const { docs } = loadSite(lang);
  const index = docs.findIndex((d) => d.slug === slug.join("/"));
  if (index < 0) notFound();
  const doc = docs[index];
  const [prev, next] = [docs[index - 1], docs[index + 1]];
  const s = STRINGS[lang];
  const categoryStart = docs.find((d) => d.category.slug === doc.category.slug)!;

  return (
    <article className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-zinc-500">
        <Link href={`/${lang}`} className="hover:text-zinc-900 dark:hover:text-zinc-100">
          {SITE_NAME}
        </Link>
        <ChevronRight className="size-3.5" />
        <Link href={`/${lang}/${categoryStart.slug}`} className="hover:text-zinc-900 dark:hover:text-zinc-100">
          {doc.category.title}
        </Link>
        {doc.group && (
          <>
            <ChevronRight className="size-3.5" />
            <span>{doc.group}</span>
          </>
        )}
        <ChevronRight className="size-3.5" />
        <span className="text-zinc-900 dark:text-zinc-100">{doc.title}</span>
      </nav>

      <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{doc.title}</h1>

      {!doc.translated && (
        <p className="mt-4 rounded-md border border-amber-300/60 bg-amber-50 px-3 py-2 text-sm text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          {s.notTranslated}
        </p>
      )}

      <div className="prose prose-zinc dark:prose-invert prose-a:text-violet-600 dark:prose-a:text-violet-400 prose-headings:scroll-mt-20 prose-pre:bg-zinc-900 prose-pre:text-zinc-100 prose-th:text-left prose-img:rounded-lg mt-6 max-w-none">
        {doc.empty ? <p className="text-zinc-500 italic">{s.stillWriting}</p> : <Markdown>{doc.body}</Markdown>}
      </div>

      {doc.images.map((img) => (
        <figure key={img.src} className="mt-8">
          {/* eslint-disable-next-line @next/next/no-img-element -- repo images of unknown size */}
          <img src={img.src} alt={img.alt} loading="lazy" className="mx-auto max-h-[70vh] rounded-lg border border-zinc-200 bg-white p-2 dark:border-zinc-800" />
          <figcaption className="mt-2 text-center text-sm text-zinc-500">{img.alt}</figcaption>
        </figure>
      ))}

      {doc.visualizations.map((src) => (
        <div key={src} className="mt-8">
          <iframe
            src={src}
            sandbox="allow-scripts"
            title={doc.title}
            loading="lazy"
            className="h-[70vh] w-full rounded-lg border border-zinc-200 bg-white dark:border-zinc-800"
          />
          <a
            href={src}
            target="_blank"
            rel="noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 text-sm text-violet-600 hover:underline dark:text-violet-400"
          >
            <Maximize2 className="size-3.5" />
            {s.openFullScreen}
          </a>
        </div>
      ))}

      <nav className="mt-12 grid gap-3 border-t border-zinc-200 pt-6 sm:grid-cols-2 dark:border-zinc-800">
        {prev ? (
          <Link
            href={`/${lang}/${prev.slug}`}
            className="group rounded-lg border border-zinc-200 p-4 hover:border-violet-400 dark:border-zinc-800 dark:hover:border-violet-500"
          >
            <span className="flex items-center gap-1 text-xs text-zinc-500">
              <ChevronLeft className="size-3.5" />
              {s.previous}
            </span>
            <span className="mt-1 block font-medium group-hover:text-violet-600 dark:group-hover:text-violet-400">
              {prev.title}
            </span>
          </Link>
        ) : (
          <span className="hidden sm:block" />
        )}
        {next && (
          <Link
            href={`/${lang}/${next.slug}`}
            className="group rounded-lg border border-zinc-200 p-4 text-right hover:border-violet-400 dark:border-zinc-800 dark:hover:border-violet-500"
          >
            <span className="flex items-center justify-end gap-1 text-xs text-zinc-500">
              {s.next}
              <ChevronRight className="size-3.5" />
            </span>
            <span className="mt-1 block font-medium group-hover:text-violet-600 dark:group-hover:text-violet-400">
              {next.title}
            </span>
          </Link>
        )}
      </nav>
    </article>
  );
}
