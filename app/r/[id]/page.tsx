import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Results from "@/components/Results";
import LeadForm from "@/components/LeadForm";
import { getReport } from "@/lib/store";
import { usd } from "@/lib/format";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = await getReport((await params).id);
  if (!r) return { title: "Report not found" };
  const title = r.result.verdict === "efficient" ? "An already-efficient LLM stack" : `Found ${usd(r.result.annualSavings)}/yr in avoidable LLM spend`;
  return { title, description: "Sourced LLM cost breakdown from Tokentrim.", openGraph: { title, type: "article" }, twitter: { card: "summary_large_image", title } };
}

export default async function ReportPage({ params }: Props) {
  const r = await getReport((await params).id);
  if (!r) notFound();
  return (
    <>
      <Results report={r.result} />
      <LeadForm reportId={r.id} verdict={r.result.verdict} />
      <p><Link href="/">Run your own estimate</Link></p>
    </>
  );
}
