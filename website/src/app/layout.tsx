import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import ServiceWorker from "@/components/ServiceWorker";
import { SITE_NAME, STRINGS } from "@/lib/i18n";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: STRINGS.en.description,
  applicationName: SITE_NAME,
  keywords: [
    "RAG",
    "Retrieval-Augmented Generation",
    "LLM",
    "vector database",
    "embeddings",
    "LangChain",
    "LlamaIndex",
    "GraphRAG",
    "RAG evaluation",
    "Hindi",
    "Hinglish",
  ],
  openGraph: { type: "website", siteName: SITE_NAME, title: SITE_NAME, description: STRINGS.en.description },
  twitter: { card: "summary", title: SITE_NAME, description: STRINGS.en.description },
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: SITE_NAME },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#09090b" },
  ],
};

// Runs before paint: dark by default unless the reader chose light, and <html lang> from the URL.
const bootScript = `(function(){try{var d=document.documentElement;if(localStorage.getItem("theme")!=="light")d.classList.add("dark");var l=location.pathname.split("/")[1];if(l==="hi")d.lang="hi";else if(l==="hinglish")d.lang="hi-Latn"}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-dvh">
        <Script id="boot" strategy="beforeInteractive">
          {bootScript}
        </Script>
        {children}
        <ServiceWorker />
      </body>
    </html>
  );
}
