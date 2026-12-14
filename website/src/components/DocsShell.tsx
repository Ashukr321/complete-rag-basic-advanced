"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, Languages, Moon, PanelLeft, Search, Sun, X } from "lucide-react";
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import { LANG_LABELS, LANG_TAGS, LANGS, SITE_NAME, isLang, type Lang, type Strings } from "@/lib/i18n";
import Logo from "./Logo";
import SearchDialog from "./SearchDialog";
import Sidebar, { type NavCategory } from "./Sidebar";

const noopSubscribe = () => () => {};
const useModKey = () =>
  useSyncExternalStore(
    noopSubscribe,
    () => (/Mac|iPhone|iPad|iPod/.test(navigator.platform) ? "⌘" : "Ctrl"),
    () => "Ctrl",
  );

const iconButton =
  "inline-flex size-9 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100";

function Brand({ lang }: { lang: Lang }) {
  return (
    <Link href={`/${lang}`} className="flex items-center gap-2 font-semibold text-zinc-900 dark:text-zinc-100">
      <Logo />
      <span className="truncate">{SITE_NAME}</span>
    </Link>
  );
}

export default function DocsShell({
  lang,
  nav,
  strings,
  children,
}: {
  lang: Lang;
  nav: NavCategory[];
  strings: Strings;
  children: React.ReactNode;
}) {
  const [desktopOpen, setDesktopOpen] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const mod = useModKey();
  const pathname = usePathname();
  const router = useRouter();

  const toggleSidebar = useCallback(() => {
    if (window.matchMedia("(min-width: 1024px)").matches) setDesktopOpen((o) => !o);
    else setMobileOpen((o) => !o);
  }, []);
  const closeMobile = useCallback(() => setMobileOpen(false), []);

  useEffect(() => {
    document.documentElement.lang = LANG_TAGS[lang];
  }, [lang]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const modKey = e.ctrlKey || e.metaKey;
      const t = e.target as HTMLElement | null;
      const typing = !!t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
      if (modKey && !e.altKey && e.code === "KeyK") {
        e.preventDefault();
        setSearchOpen((o) => !o);
      } else if (modKey && !e.altKey && !e.shiftKey && e.code === "KeyB") {
        e.preventDefault();
        toggleSidebar();
      } else if (e.key === "Escape") {
        setMobileOpen(false);
      } else if (!typing && !modKey && !e.altKey && e.code === "Slash") {
        e.preventDefault();
        if (e.shiftKey) toggleSidebar();
        else setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [toggleSidebar]);

  const switchLang = (next: string) => {
    if (!isLang(next)) return;
    document.documentElement.lang = LANG_TAGS[next];
    router.push(`/${next}${pathname.slice(lang.length + 1)}`);
  };

  const toggleTheme = () => {
    const dark = document.documentElement.classList.toggle("dark");
    localStorage.setItem("theme", dark ? "dark" : "light");
  };

  return (
    <div className="flex min-h-dvh">
      {/* Desktop sidebar: width animates, the inner wrapper keeps its width so nothing reflows. */}
      <aside
        className={`sticky top-0 hidden h-dvh shrink-0 overflow-hidden border-zinc-200 bg-zinc-50/60 transition-[width,visibility] duration-300 ease-out lg:block dark:border-zinc-800 dark:bg-zinc-950 ${
          desktopOpen ? "w-64 border-r" : "invisible w-0"
        }`}
      >
        <div className="flex h-full w-64 flex-col">
          <div className="flex h-14 shrink-0 items-center border-b border-zinc-200 px-4 dark:border-zinc-800">
            <Brand lang={lang} />
          </div>
          <Sidebar lang={lang} nav={nav} />
        </div>
      </aside>

      {/* Mobile drawer */}
      <div inert={!mobileOpen} className={`fixed inset-0 z-50 lg:hidden ${mobileOpen ? "" : "pointer-events-none"}`}>
        <div
          onClick={closeMobile}
          className={`absolute inset-0 bg-black/60 transition-opacity duration-300 ${mobileOpen ? "opacity-100" : "opacity-0"}`}
        />
        <aside
          className={`absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-zinc-200 bg-white shadow-xl transition-transform duration-300 ease-out dark:border-zinc-800 dark:bg-zinc-950 ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-zinc-200 pr-2 pl-4 dark:border-zinc-800">
            <Brand lang={lang} />
            <button type="button" onClick={closeMobile} className={iconButton} aria-label={strings.closeSidebar}>
              <X className="size-5" />
            </button>
          </div>
          <Sidebar lang={lang} nav={nav} onNavigate={closeMobile} />
        </aside>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b border-zinc-200 bg-white/80 px-2 backdrop-blur sm:px-4 dark:border-zinc-800 dark:bg-zinc-950/80">
          <button
            type="button"
            onClick={toggleSidebar}
            className={iconButton}
            aria-label={strings.toggleSidebar}
            title={`${strings.toggleSidebar} (${mod} B)`}
          >
            <PanelLeft className="size-5" />
          </button>
          <Link href={`/${lang}`} className="lg:hidden" aria-label={SITE_NAME}>
            <Logo />
          </Link>
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-9 min-w-0 flex-1 items-center gap-2 rounded-md border border-zinc-200 px-3 text-sm text-zinc-500 hover:border-zinc-300 sm:max-w-72 dark:border-zinc-800 dark:hover:border-zinc-700"
          >
            <Search className="size-4 shrink-0" />
            <span className="truncate">{strings.searchPlaceholder}</span>
            <kbd className="ml-auto hidden rounded border border-zinc-200 px-1.5 font-mono text-[11px] sm:inline dark:border-zinc-700">
              {mod} K
            </kbd>
          </button>
          <div className="ml-auto flex shrink-0 items-center gap-1">
            <label className="relative flex items-center text-zinc-600 dark:text-zinc-400">
              <span className="sr-only">{strings.language}</span>
              <Languages className="pointer-events-none absolute left-2 size-4" />
              <select
                value={lang}
                onChange={(e) => switchLang(e.target.value)}
                className="h-9 cursor-pointer appearance-none rounded-md border border-zinc-200 bg-transparent pr-7 pl-8 text-sm text-zinc-700 hover:border-zinc-300 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-700 [&>option]:bg-white dark:[&>option]:bg-zinc-900"
              >
                {LANGS.map((l) => (
                  <option key={l} value={l}>
                    {LANG_LABELS[l]}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute right-2 size-3.5" />
            </label>
            <button type="button" onClick={toggleTheme} className={iconButton} aria-label={strings.toggleTheme}>
              <Sun className="hidden size-5 dark:block" />
              <Moon className="size-5 dark:hidden" />
            </button>
          </div>
        </header>
        <main className="flex-1">{children}</main>
      </div>

      <SearchDialog lang={lang} nav={nav} strings={strings} open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}
