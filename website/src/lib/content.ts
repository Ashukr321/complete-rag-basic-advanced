import fs from "node:fs";
import path from "node:path";
import { LANGS, STRINGS, type Lang } from "./i18n";

// Notes live in the repo root, one level above website/. Read at build time only:
// every page is prerendered, so the server never needs these files at runtime.
export const CONTENT_ROOT = process.env.CONTENT_DIR
  ? path.resolve(/*turbopackIgnore: true*/ process.env.CONTENT_DIR)
  : path.join(/*turbopackIgnore: true*/ process.cwd(), "..");
// Hindi / Hinglish copies of the notes, same relative paths as the originals.
export const TRANSLATIONS_DIR = path.join(/*turbopackIgnore: true*/ process.cwd(), "content");

/** Repo paths (posix) of images that are unrelated to the notes and must not be placed on a page. */
export const IGNORED_IMAGES: string[] = [];

const SKIP_DIRS = new Set(["website", "node_modules", ".git", ".claude", ".next", ".vercel"]);
const IMAGE_RE = /\.(svg|png|jpe?g|webp|gif)$/i;
const ASSET_RE = /\.(svg|png|jpe?g|webp|gif|html)$/i;
const CATEGORY_DIR_RE = /^\d+[_-]/;

/**
 * The notes at the repo root are flat numbered files, so they are grouped into
 * virtual categories here instead of being moved into folders.
 * Root .md files not listed here land in the last category.
 */
const ROOT_CATEGORIES: { slug: string; title: Record<Lang, string>; files: string[] }[] = [
  {
    slug: "basics",
    title: { en: "Basics", hi: "बुनियादी बातें", hinglish: "Basics" },
    files: ["README.md", "01-what-is-rag.md", "02-how-rag-works.md", "03-types-of-rag.md"],
  },
  {
    slug: "building",
    title: { en: "Building RAG", hi: "RAG बनाना", hinglish: "RAG Banana" },
    files: ["04-rag-components.md", "05-vector-databases.md", "06-rag-frameworks.md"],
  },
  {
    slug: "advanced",
    title: { en: "Advanced", hi: "एडवांस्ड", hinglish: "Advanced" },
    files: ["07-advanced-rag-techniques.md", "08-rag-vs-fine-tuning.md"],
  },
  {
    slug: "production",
    title: { en: "Production", hi: "प्रोडक्शन", hinglish: "Production" },
    files: ["09-rag-evaluation.md", "10-rag-use-cases.md", "11-rag-best-practices.md"],
  },
  {
    slug: "resources",
    title: { en: "Resources", hi: "संसाधन", hinglish: "Resources" },
    files: ["references.md"],
  },
];

const ACRONYMS: Record<string, string> = {
  rag: "RAG", llm: "LLM", llms: "LLMs", api: "API", apis: "APIs", ai: "AI", ml: "ML",
  nlp: "NLP", sql: "SQL", pdf: "PDF", crag: "CRAG", hyde: "HyDE", raptor: "RAPTOR",
  xss: "XSS", csrf: "CSRF", cors: "CORS", http: "HTTP", json: "JSON", html: "HTML",
};

export type DocImage = { src: string; alt: string };
export type Category = { slug: string; title: string };
export type Doc = {
  slug: string;
  lang: Lang;
  /** Repo path of the .md file, or of the folder for an image-only page. */
  source: string;
  category: Category;
  group?: string;
  title: string;
  description: string;
  body: string;
  empty: boolean;
  /** Images placed on this page that its body does not already show. */
  images: DocImage[];
  /** URLs of HTML visualizations to embed. */
  visualizations: string[];
  /** false when a Hindi/Hinglish page falls back to the English note. */
  translated: boolean;
};
export type Site = { docs: Doc[]; categories: (Category & { docs: Doc[] })[] };

type Entry = {
  slug: string;
  source: string;
  folder: string;
  kind: "md" | "folder";
  category: { slug: string; title: Record<Lang, string> };
  group?: string;
  readme: boolean;
  overview?: boolean;
  /** Title from the folder name (README, concept.md, image-only folder). */
  folderTitle?: string;
  fileTitle: string;
};

type Options = { root?: string; translationsDir?: string };

const stripNumber = (name: string) => name.replace(/\.[^.]+$/, "").replace(/^\d+[-_.\s]*/, "");

export const titleCase = (name: string) =>
  stripNumber(name)
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((w) => ACRONYMS[w.toLowerCase()] ?? w[0].toUpperCase() + w.slice(1))
    .join(" ");

export const slugify = (name: string) =>
  stripNumber(name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function readDir(root: string, rel: string) {
  return fs
    .readdirSync(/*turbopackIgnore: true*/ path.join(/*turbopackIgnore: true*/ root, rel), {
      withFileTypes: true,
    })
    .sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }));
}

/** Every file under the repo with a matching extension, skipping the site itself and tooling folders. */
function listFiles(root: string, re: RegExp, rel = ""): string[] {
  return readDir(root, rel).flatMap((e) => {
    const child = rel ? `${rel}/${e.name}` : e.name;
    if (e.isDirectory()) return SKIP_DIRS.has(e.name) ? [] : listFiles(root, re, child);
    return re.test(e.name) ? [child] : [];
  });
}

export const listAssets = (root = CONTENT_ROOT) => listFiles(root, ASSET_RE);
export const listRepoImages = (root = CONTENT_ROOT) =>
  listFiles(root, IMAGE_RE).filter((p) => !IGNORED_IMAGES.includes(p));

function collectEntries(root: string): Entry[] {
  const entries: Entry[] = [];
  const top = readDir(root, "");
  const rootMd = top.filter((e) => e.isFile() && /\.md$/i.test(e.name)).map((e) => e.name);
  const mapped = new Set(ROOT_CATEGORIES.flatMap((c) => c.files));
  const leftovers = rootMd.filter((f) => !mapped.has(f));

  ROOT_CATEGORIES.forEach((cat, i) => {
    const files = [...cat.files, ...(i === ROOT_CATEGORIES.length - 1 ? leftovers : [])];
    for (const file of files.filter((f) => rootMd.includes(f))) {
      const readme = /^readme\.md$/i.test(file);
      entries.push({
        slug: `${cat.slug}/${readme ? "overview" : slugify(file)}`,
        source: file,
        folder: "",
        kind: "md",
        category: cat,
        readme,
        overview: readme,
        fileTitle: titleCase(file),
      });
    }
  });

  // Real category folders (01_Intro, 02_Advanced …), if the repo grows into them.
  for (const dir of top.filter((e) => e.isDirectory() && CATEGORY_DIR_RE.test(e.name))) {
    const title = titleCase(dir.name);
    walk(root, dir.name, { slug: slugify(dir.name), title: { en: title, hi: title, hinglish: title } }, undefined, [slugify(dir.name)], entries);
  }
  return entries;
}

function walk(root: string, rel: string, category: Entry["category"], group: string | undefined, slugParts: string[], entries: Entry[]) {
  const items = readDir(root, rel);
  const mds = items.filter((e) => e.isFile() && /\.md$/i.test(e.name)).map((e) => e.name);
  const readme = mds.find((n) => /^readme\.md$/i.test(n));
  const folderTitle = titleCase(path.posix.basename(rel));
  const base = { folder: rel, kind: "md" as const, category, group };

  if (readme) {
    entries.push({ ...base, slug: slugParts.join("/"), source: `${rel}/${readme}`, readme: true, folderTitle, fileTitle: folderTitle });
  }
  for (const file of mds.filter((n) => n !== readme)) {
    entries.push({
      ...base,
      slug: [...slugParts, slugify(file)].join("/"),
      source: `${rel}/${file}`,
      readme: false,
      folderTitle: /^concept\.md$/i.test(file) ? folderTitle : undefined,
      fileTitle: titleCase(file),
    });
  }
  if (!mds.length && items.some((e) => e.isFile() && IMAGE_RE.test(e.name))) {
    entries.push({ ...base, kind: "folder", slug: slugParts.join("/"), source: rel, readme: true, folderTitle, fileTitle: folderTitle });
  }
  for (const dir of items.filter((e) => e.isDirectory() && !SKIP_DIRS.has(e.name))) {
    const sub = titleCase(dir.name);
    walk(root, `${rel}/${dir.name}`, category, group ? `${group} / ${sub}` : sub, [...slugParts, slugify(dir.name)], entries);
  }
}

const FENCE_RE = /^(```|~~~)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm;

/** Apply fn to the markdown outside fenced code blocks. */
function outsideCode(md: string, fn: (text: string) => string) {
  let out = "";
  let last = 0;
  for (const m of md.matchAll(FENCE_RE)) {
    out += fn(md.slice(last, m.index)) + m[0];
    last = m.index + m[0].length;
  }
  return out + fn(md.slice(last));
}

function firstH1(md: string) {
  let inFence = false;
  for (const line of md.split("\n")) {
    if (/^(```|~~~)/.test(line)) inFence = !inFence;
    else if (!inFence && /^#\s+\S/.test(line)) return line;
  }
}

function describe(md: string) {
  const para: string[] = [];
  let inFence = false;
  for (const raw of md.split("\n")) {
    const line = raw.trim();
    if (/^(```|~~~)/.test(line)) inFence = !inFence;
    if (inFence || /^(```|~~~)/.test(line)) continue;
    if (!line) {
      if (para.length) break;
      continue;
    }
    if (/^(#|\||[-*+]\s|>|---|<|!\[|\d+\.\s)/.test(line)) {
      if (para.length) break;
      continue;
    }
    para.push(line);
  }
  const text = para
    .join(" ")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length <= 160 ? text : text.slice(0, 157).replace(/\s+\S*$/, "") + "…";
}

const decode = (p: string) => {
  try {
    return decodeURIComponent(p);
  } catch {
    return p;
  }
};
const resolveRel = (folder: string, target: string) => path.posix.normalize(path.posix.join(folder, decode(target)));
const assetUrl = (rel: string) => "/content/" + rel.split("/").map(encodeURIComponent).join("/");
const isExternal = (url: string) => /^([a-z]+:|\/\/|#|\/)/i.test(url);

const cache = new Map<string, Map<Lang, Site>>();

export function loadSite(lang: Lang, opts: Options = {}): Site {
  const root = opts.root ?? CONTENT_ROOT;
  const translationsDir = opts.translationsDir ?? TRANSLATIONS_DIR;
  const key = `${root}|${translationsDir}`;
  if (!cache.has(key)) cache.set(key, build(root, translationsDir));
  return cache.get(key)!.get(lang)!;
}

function build(root: string, translationsDir: string) {
  const entries = collectEntries(root);
  const slugByMd = new Map(entries.filter((e) => e.kind === "md").map((e) => [e.source, e.slug]));
  const images = new Set(listRepoImages(root));
  const read = (file: string) => fs.readFileSync(/*turbopackIgnore: true*/ file, "utf8").replace(/^﻿/, "");

  const render = (md: string, entry: Entry, lang: Lang, linked: Set<string>) =>
    outsideCode(md, (text) =>
      text
        .replace(/(!?)\[([^\]]*)\]\(([^)\s]+)((?:\s+"[^"]*")?)\)/g, (all, bang: string, label: string, url: string, title: string) => {
          if (isExternal(url)) return all;
          const [file, hash = ""] = url.split("#");
          const rel = resolveRel(entry.folder, file);
          if (bang) {
            if (!images.has(rel)) return all;
            linked.add(rel);
            return `![${label}](${assetUrl(rel)}${title})`;
          }
          if (!/\.md$/i.test(file)) return all;
          const slug = slugByMd.get(rel);
          // A link to a note that doesn't exist renders as plain text, not a 404.
          return slug ? `[${label}](/${lang}/${slug}${hash ? `#${hash}` : ""}${title})` : label;
        })
        .replace(/(<img\b[^>]*?\bsrc=)(["'])([^"']+)\2/gi, (all, pre: string, q: string, url: string) => {
          if (isExternal(url)) return all;
          const rel = resolveRel(entry.folder, url);
          if (!images.has(rel)) return all;
          linked.add(rel);
          return `${pre}${q}${assetUrl(rel)}${q}`;
        }),
    );

  // English pass decides which images each body already shows.
  const linkedBy = new Map<string, Set<string>>();
  const allLinked = new Set<string>();
  for (const e of entries.filter((e) => e.kind === "md")) {
    const set = new Set<string>();
    render(read(path.join(/*turbopackIgnore: true*/ root, e.source)), e, "en", set);
    linkedBy.set(e.source, set);
    set.forEach((i) => allLinked.add(i));
  }

  // Place every image and visualization nobody links.
  const placed = new Map<string, string[]>();
  const place = (source: string, rel: string) => placed.set(source, [...(placed.get(source) ?? []), rel]);
  const words = (name: string) => stripNumber(path.posix.basename(name)).toLowerCase().split(/[-_\s]+/).filter(Boolean);
  const nearest = (rel: string) => {
    for (let folder = path.posix.dirname(rel); ; folder = path.posix.dirname(folder)) {
      const dir = folder === "." ? "" : folder;
      const here = entries.filter((e) => e.folder === dir);
      const pick = here.find((e) => e.readme) ?? here[0];
      if (pick) return pick;
      if (!dir) return undefined;
    }
  };
  for (const img of images) {
    if (allLinked.has(img)) continue;
    const w = words(img);
    const byName = entries.filter((e) => e.kind === "md" && w.every((x) => words(e.source).includes(x)));
    const targets = byName.length ? byName : [nearest(img)].filter((e) => e !== undefined);
    targets.forEach((e) => place(e.source, img));
  }
  const visuals = new Map<string, string[]>();
  for (const html of listFiles(root, /\.html$/i)) {
    const e = nearest(html);
    if (e) visuals.set(e.source, [...(visuals.get(e.source) ?? []), assetUrl(html)]);
  }

  const result = new Map<Lang, Site>();
  for (const lang of LANGS) {
    const docs: Doc[] = entries.map((e) => {
      let md = "";
      let translated = lang === "en";
      if (e.kind === "md") {
        const tr = path.join(/*turbopackIgnore: true*/ translationsDir, lang, e.source);
        translated = lang === "en" || fs.existsSync(/*turbopackIgnore: true*/ tr);
        md = read(translated && lang !== "en" ? tr : path.join(/*turbopackIgnore: true*/ root, e.source));
      }
      const h1 = firstH1(md);
      const h1Text = h1?.replace(/^#\s+/, "").replace(/\s+#*\s*$/, "").trim();
      if (h1) md = md.replace(h1, "");
      const title = e.overview
        ? STRINGS[lang].overview
        : (e.folderTitle ?? (h1Text && h1Text.length <= 60 ? h1Text : e.fileTitle));
      const body = render(md, e, lang, new Set()).trim();
      const shown = linkedBy.get(e.source) ?? new Set();
      return {
        slug: e.slug,
        lang,
        source: e.source,
        category: { slug: e.category.slug, title: e.category.title[lang] },
        group: e.group,
        title,
        description: describe(body) || STRINGS[lang].description,
        body,
        empty: e.kind === "md" && !body,
        images: (placed.get(e.source) ?? [])
          .filter((i) => !shown.has(i))
          .map((i) => ({ src: assetUrl(i), alt: titleCase(path.posix.basename(i)) })),
        visualizations: visuals.get(e.source) ?? [],
        translated,
      };
    });
    const categories = [...new Map(docs.map((d) => [d.category.slug, d.category])).values()].map((c) => ({
      ...c,
      docs: docs.filter((d) => d.category.slug === c.slug),
    }));
    result.set(lang, { docs, categories });
  }
  return result;
}

export const getDoc = (lang: Lang, slug: string, opts?: Options) =>
  loadSite(lang, opts).docs.find((d) => d.slug === slug);
