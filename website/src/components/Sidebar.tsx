"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";

export type NavDoc = { slug: string; title: string; group?: string };
export type NavCategory = { slug: string; title: string; docs: NavDoc[] };

export default function Sidebar({
  lang,
  nav,
  onNavigate,
}: {
  lang: Lang;
  nav: NavCategory[];
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  // Only categories the reader clicked are stored; the rest follow the current page.
  const [toggled, setToggled] = useState<Record<string, boolean>>({});

  return (
    <nav className="flex-1 overflow-y-auto px-2 py-3 text-sm">
      {nav.map((cat) => {
        const isActive = cat.docs.some((d) => pathname === `/${lang}/${d.slug}`);
        const open = toggled[cat.slug] ?? isActive;
        return (
          <div key={cat.slug} className="mb-0.5">
            <button
              type="button"
              aria-expanded={open}
              onClick={() => setToggled((t) => ({ ...t, [cat.slug]: !open }))}
              className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left font-medium text-zinc-800 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-900"
            >
              {cat.title}
              <ChevronRight
                className={`size-4 shrink-0 text-zinc-400 transition-transform duration-300 ${open ? "rotate-90" : ""}`}
              />
            </button>
            <div
              inert={!open}
              className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              }`}
            >
              <ul className="overflow-hidden">
                {cat.docs.map((d, i) => {
                  const href = `/${lang}/${d.slug}`;
                  const current = pathname === href;
                  const heading = d.group && d.group !== cat.docs[i - 1]?.group;
                  return (
                    <li key={d.slug}>
                      {heading && (
                        <p className="mt-2 mb-1 ml-3 text-[11px] font-semibold tracking-wider text-zinc-500 uppercase">
                          {d.group}
                        </p>
                      )}
                      <Link
                        href={href}
                        onClick={onNavigate}
                        aria-current={current ? "page" : undefined}
                        className={`my-0.5 ml-2 block rounded-md px-3 py-1.5 ${
                          current
                            ? "bg-violet-500/10 font-medium text-violet-700 dark:text-violet-300"
                            : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
                        }`}
                      >
                        {d.title}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        );
      })}
    </nav>
  );
}
