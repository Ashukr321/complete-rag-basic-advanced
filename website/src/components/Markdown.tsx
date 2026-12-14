import Link from "next/link";
import ReactMarkdown from "react-markdown";
import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";
import Mermaid from "./Mermaid";

export default function Markdown({ children }: { children: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      // Raw HTML is the repo owner's own notes (e.g. <img> tags), not user input.
      rehypePlugins={[rehypeRaw]}
      components={{
        pre: ({ node, ...props }) => {
          const code = node?.children[0];
          if (code?.type === "element" && String(code.properties.className ?? "").includes("language-mermaid")) {
            const chart = code.children.map((c) => (c.type === "text" ? c.value : "")).join("");
            return <Mermaid chart={chart.trim()} />;
          }
          return <pre {...props} />;
        },
        table: ({ node, ...props }) => (
          <div className="overflow-x-auto">
            <table {...props} />
          </div>
        ),
        a: ({ node, href = "", ...props }) =>
          href.startsWith("/") ? (
            <Link href={href} {...props} />
          ) : (
            <a href={href} {...props} {...(/^https?:/.test(href) ? { target: "_blank", rel: "noreferrer" } : {})} />
          ),
        // eslint-disable-next-line @next/next/no-img-element -- repo images of unknown size, served as-is
        img: ({ node, alt = "", ...props }) => <img alt={alt} loading="lazy" {...props} />,
      }}
    >
      {children}
    </ReactMarkdown>
  );
}
