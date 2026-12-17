import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: "Tokentrim — find the LLM spend you don't need to pay",
  description: "Describe your LLM workload and get a sourced, line-by-line estimate of savings from cheaper models, caching, batch pricing and routing. Free, no login.",
  openGraph: { title: "Tokentrim — LLM cost optimizer", description: "See how much of your LLM bill is avoidable.", type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="wrap">
          <header className="top"><Link className="brand" href="/">Tokentrim</Link><span className="sub" style={{ margin: 0 }}>Free LLM cost audit</span></header>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
