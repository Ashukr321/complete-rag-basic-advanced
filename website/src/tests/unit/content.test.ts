// @vitest-environment node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { CONTENT_ROOT, getDoc, listAssets, listRepoImages, loadSite } from "@/lib/content";
import { LANGS } from "@/lib/i18n";

const imagesShown = (lang: (typeof LANGS)[number], opts?: Parameters<typeof loadSite>[1]) =>
  loadSite(lang, opts).docs.flatMap((d) => [...d.images.map((i) => i.src), d.body]).join("\n");

describe("real notes", () => {
  it.each(LANGS)("%s: slugs are unique and URL-safe, every doc has a title", (lang) => {
    const { docs } = loadSite(lang);
    const slugs = docs.map((d) => d.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const d of docs) {
      expect(d.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*(\/[a-z0-9]+(-[a-z0-9]+)*)*$/);
      expect(d.title.trim()).not.toBe("");
      expect(d.title).not.toMatch(/^concept$/i);
    }
  });

  it("every root note is a page, in every language, with the same URLs", () => {
    const rootNotes = fs.readdirSync(CONTENT_ROOT).filter((f) => f.endsWith(".md"));
    const en = loadSite("en").docs;
    expect(en.map((d) => d.source).sort()).toEqual(rootNotes.sort());
    for (const lang of LANGS) expect(loadSite(lang).docs.map((d) => d.slug)).toEqual(en.map((d) => d.slug));
  });

  it("root README is the Overview page of the first category; a missing page is undefined", () => {
    expect(getDoc("en", "basics/overview")?.source).toBe("README.md");
    expect(getDoc("hi", "basics/overview")?.title).toBe("परिचय");
    expect(getDoc("en", "does/not-exist")).toBeUndefined();
  });

  it("all Hindi and Hinglish pages are translated, and links point inside their language", () => {
    for (const lang of ["hi", "hinglish"] as const) {
      const { docs } = loadSite(lang);
      expect(docs.filter((d) => !d.translated).map((d) => d.slug)).toEqual([]);
      const links = docs
        .flatMap((d) => [...d.body.matchAll(/\]\((\/[^)]+)\)/g)].map((m) => m[1]))
        .filter((l) => !l.startsWith("/content/"));
      expect(docs[0].body).toContain("](/content/assets/banner.svg)");
      expect(links.length).toBeGreaterThan(0);
      for (const l of links) expect(l.startsWith(`/${lang}/`)).toBe(true);
      expect(docs.some((d) => d.body.includes(".md)"))).toBe(false);
    }
  });

  it("every repo image appears on at least one page", () => {
    for (const img of listRepoImages()) expect(imagesShown("en")).toContain(img.split("/").map(encodeURIComponent).join("/"));
  });

  it("no asset from website/, .git or .claude is servable", () => {
    expect(listAssets().filter((p) => /^(website|\.git|\.claude|node_modules)\//.test(p))).toEqual([]);
  });
});

describe("fixture repo (folders, images, visualizations)", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "notes-"));
  const tr = fs.mkdtempSync(path.join(os.tmpdir(), "tr-"));
  const write = (rel: string, text = "") => {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), text);
  };
  write("README.md", "# Fixture\n\nRoot intro.");
  write("01_Intro/README.md", "# Intro\n\nSee [missing](nope.md) and ![](./img/a%20b.png).");
  write("01_Intro/img/a b.png");
  write("01_Intro/validation-vs-sanitization.md", "# Validation vs Sanitization\n\nText.");
  write("01_Intro/validation.svg", "<svg/>");
  write("01_Intro/stray.png");
  write("01_Intro/demo.html", "<p>viz</p>");
  write("01_Intro/basics/concept.md", "");
  write("01_Intro/diagrams/only.svg", "<svg/>");
  write("website/secret.png");
  write(".claude/x.svg");
  const opts = { root, translationsDir: tr };
  afterAll(() => fs.rmSync(root, { recursive: true, force: true }));

  it("folders become categories and groups; READMEs map to their folder", () => {
    const { docs } = loadSite("en", opts);
    expect(getDoc("en", "intro", opts)?.title).toBe("Intro");
    expect(getDoc("en", "intro/basics/concept", opts)).toMatchObject({ title: "Basics", group: "Basics", empty: true });
    expect(docs.some((d) => d.title === "Concept")).toBe(false);
  });

  it("missing links become text; linked, name-matched and stray images are placed", () => {
    const intro = getDoc("en", "intro", opts)!;
    expect(intro.body).toContain("See missing and");
    expect(intro.body).toContain("/content/01_Intro/img/a%20b.png");
    expect(intro.images.map((i) => i.src)).toEqual(["/content/01_Intro/stray.png"]);
    expect(intro.visualizations).toEqual(["/content/01_Intro/demo.html"]);
    expect(getDoc("en", "intro/validation-vs-sanitization", opts)?.images[0].src).toBe("/content/01_Intro/validation.svg");
  });

  it("an image-only folder gets its own page and every image is shown", () => {
    expect(getDoc("en", "intro/diagrams", opts)?.images.map((i) => i.src)).toEqual(["/content/01_Intro/diagrams/only.svg"]);
    for (const img of listRepoImages(root)) expect(imagesShown("en", opts)).toContain(img.split("/").map(encodeURIComponent).join("/"));
    expect(listAssets(root).some((p) => p.startsWith("website/") || p.startsWith(".claude/"))).toBe(false);
  });
});
