# RAG Complete Guide — website

Docs site for the notes in the repo root, in **English**, **हिन्दी** and **Hinglish**.
Next.js 16 (App Router, fully prerendered), Tailwind 4, `react-markdown`, `cmdk`.

## Where content comes from

| What | Where |
| --- | --- |
| English notes | `../*.md` (repo root; `CONTENT_DIR` overrides) |
| Hindi / Hinglish | `content/hi/*.md`, `content/hinglish/*.md` — same file names as the originals; a missing file falls back to English with a notice |
| Sidebar categories | `ROOT_CATEGORIES` in `src/lib/content.ts` (the root notes are flat, so they are grouped there); folders named like `01_Intro` become categories automatically |
| Images / HTML visualizations | any `svg/png/jpg/webp/gif/html` in the repo, served at `/content/<path>` |
| UI strings | `src/lib/i18n.ts` |

URLs are `/<lang>/<category>/<topic>`, and `/` redirects to `/en`.

## Commands

```bash
npm install
npm run dev          # http://localhost:3000
npm run lint && npm run typecheck && npm run test:unit
npm run build && npm start
```

## Keyboard

`Ctrl/⌘ K` or `/` → search · `Shift /` or `Ctrl/⌘ B` → toggle sidebar · `Esc` → close.

## Deploy

- **Vercel:** set Root Directory to `website`, plus `NEXT_PUBLIC_APP_URL`.
- **Docker** (build context is the repo root, because the notes live outside `website/`):

  ```bash
  cd website && NEXT_PUBLIC_APP_URL=https://your.domain docker compose up --build
  ```
