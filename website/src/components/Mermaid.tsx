"use client";

import { useEffect, useId, useRef } from "react";

/**
 * Renders a mermaid diagram in the browser. The source stays visible as a code block
 * until the SVG is ready (and if the diagram fails to parse), so pages work without JS.
 */
export default function Mermaid({ chart }: { chart: string }) {
  const wrapper = useRef<HTMLDivElement>(null);
  const target = useRef<HTMLDivElement>(null);
  const id = "mermaid-" + useId().replace(/[^a-zA-Z0-9]/g, "");

  useEffect(() => {
    let cancelled = false;
    let run = 0;
    const draw = async () => {
      const mine = ++run;
      const renderId = `${id}-${mine}`;
      const { default: mermaid } = await import("mermaid");
      const dark = document.documentElement.classList.contains("dark");
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme: "base",
        fontFamily: "inherit",
        flowchart: { wrappingWidth: 360 },
        themeVariables: dark
          ? {
              darkMode: true,
              background: "#18181b",
              primaryColor: "#1e1b4b",
              primaryTextColor: "#ede9fe",
              primaryBorderColor: "#8b5cf6",
              secondaryColor: "#27272a",
              tertiaryColor: "#18181b",
              lineColor: "#a78bfa",
              textColor: "#e4e4e7",
            }
          : {
              primaryColor: "#ede9fe",
              primaryTextColor: "#1e1b4b",
              primaryBorderColor: "#8b5cf6",
              secondaryColor: "#f4f4f5",
              tertiaryColor: "#fafafa",
              lineColor: "#6d28d9",
              textColor: "#27272a",
            },
      });
      try {
        const { svg } = await mermaid.render(renderId, chart);
        // A theme toggle mid-render starts a newer run; only the latest one may paint.
        if (cancelled || mine !== run || !target.current || !wrapper.current) return;
        target.current.innerHTML = svg;
        wrapper.current.dataset.rendered = "true";
      } catch {
        // Invalid diagram: keep showing the source.
        document.getElementById(`d${renderId}`)?.remove();
      }
    };
    draw();
    // Re-draw in the new colours when the theme toggles.
    const observer = new MutationObserver(draw);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [chart, id]);

  return (
    <div ref={wrapper} className="group not-prose my-6">
      <div
        ref={target}
        role="img"
        aria-label="Diagram"
        className="hidden justify-center overflow-x-auto rounded-lg border border-zinc-200 bg-white p-4 group-data-[rendered=true]:flex dark:border-zinc-800 dark:bg-zinc-900/60 [&_svg]:h-auto [&_svg]:max-w-full"
      />
      <pre className="overflow-x-auto rounded-lg bg-zinc-900 p-4 text-sm text-zinc-100 group-data-[rendered=true]:hidden">
        <code>{chart}</code>
      </pre>
    </div>
  );
}
