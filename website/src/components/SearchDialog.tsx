"use client";

import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import type { Lang, Strings } from "@/lib/i18n";
import type { NavCategory } from "./Sidebar";

// Every typed word must appear; cmdk's default fuzzy match lets "cors" match unrelated titles.
export const matchAllWords = (value: string, search: string, keywords: string[] = []) => {
  const hay = [value, ...keywords].join(" ").toLowerCase();
  return search
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => hay.includes(w))
    ? 1
    : 0;
};

export default function SearchDialog({
  lang,
  nav,
  strings,
  open,
  onOpenChange,
}: {
  lang: Lang;
  nav: NavCategory[];
  strings: Strings;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  return (
    <Command.Dialog
      open={open}
      onOpenChange={onOpenChange}
      label={strings.search}
      filter={matchAllWords}
      overlayClassName="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
      contentClassName="fixed top-[12vh] left-1/2 z-50 w-[92vw] max-w-xl -translate-x-1/2 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
    >
      <Command.Input
        placeholder={strings.searchPlaceholder}
        className="w-full border-b border-zinc-200 bg-transparent px-4 py-3 text-sm outline-none placeholder:text-zinc-500 dark:border-zinc-800"
      />
      <Command.List className="max-h-[60vh] overflow-y-auto p-2">
        <Command.Empty className="py-8 text-center text-sm text-zinc-500">{strings.noResults}</Command.Empty>
        {nav.map((cat) => (
          <Command.Group key={cat.slug} heading={cat.title}>
            {cat.docs.map((d) => (
              <Command.Item
                key={d.slug}
                value={d.slug}
                keywords={[d.title, d.group ?? "", cat.title]}
                onSelect={() => {
                  onOpenChange(false);
                  router.push(`/${lang}/${d.slug}`);
                }}
                className="flex cursor-pointer items-center justify-between gap-3 rounded-md px-3 py-2 text-sm"
              >
                <span>{d.title}</span>
                {d.group && <span className="shrink-0 text-xs text-zinc-500">{d.group}</span>}
              </Command.Item>
            ))}
          </Command.Group>
        ))}
      </Command.List>
    </Command.Dialog>
  );
}
