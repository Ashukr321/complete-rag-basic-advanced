import Link from "next/link";
import Logo from "@/components/Logo";
import { STRINGS } from "@/lib/i18n";

export default function NotFound() {
  const s = STRINGS.en;
  return (
    <main className="flex min-h-dvh items-center justify-center px-4">
      <div className="w-full max-w-md rounded-xl border border-zinc-200 p-8 text-center dark:border-zinc-800">
        <Logo className="mx-auto size-12" />
        <p className="mt-5 text-sm font-semibold tracking-widest text-violet-600 uppercase dark:text-violet-400">404</p>
        <h1 className="mt-2 text-2xl font-bold">{s.notFoundTitle}</h1>
        <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{s.notFoundText}</p>
        <Link
          href="/en"
          className="mt-6 inline-flex rounded-md bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {s.goHome}
        </Link>
      </div>
    </main>
  );
}
