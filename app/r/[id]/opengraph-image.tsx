import { ImageResponse } from "next/og";
import { getReport } from "@/lib/store";
import { usd } from "@/lib/format";

export const alt = "LLM cost savings report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const r = await getReport((await params).id);
  const eff = r?.result.verdict === "efficient";
  const big = r ? (eff ? "Already efficient" : usd(r.result.annualSavings)) : "Tokentrim";
  const small = r ? (eff ? "No invented savings." : "avoidable LLM spend per year") : "LLM cost optimizer";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 80, background: "#0c1320", color: "#eaf0f8" }}>
        <div style={{ fontSize: 36, color: "#a3b1c6" }}>Tokentrim</div>
        <div style={{ fontSize: eff ? 120 : 190, fontWeight: 700, color: "#5fd3a5", lineHeight: 1.05 }}>{big}</div>
        <div style={{ fontSize: 44 }}>{small}</div>
        {r && !eff && <div style={{ fontSize: 30, color: "#a3b1c6", marginTop: 24 }}>{`${usd(r.result.currentMonthly)}/mo now → ${usd(r.result.optimizedMonthly)}/mo`}</div>}
      </div>
    ),
    size,
  );
}
