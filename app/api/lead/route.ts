import { NextResponse } from "next/server";
import { z } from "zod";
import { clientIp, rateLimit } from "@/lib/ratelimit";
import { getReport, saveLead } from "@/lib/store";
import { siteUrl } from "@/lib/siteurl";

const body = z.object({
  email: z.string().email().max(200),
  company: z.string().max(100).optional(),
  role: z.string().max(100).optional(),
  spendBand: z.enum(["<1k", "1k-10k", "10k-50k", "50k+"]).optional(),
  reportId: z.string().max(16),
  wantsCall: z.boolean().default(false),
  priceAlerts: z.boolean().default(false),
  website: z.string().max(0).optional(), // honeypot: real users never fill this
});

export async function POST(req: Request) {
  const rl = rateLimit(`lead:${clientIp(req)}`, 5, 60 * 60_000);
  if (!rl.ok) return NextResponse.json({ message: "Too many attempts. Try again later." }, { status: 429 });
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ message: "Enter a valid email address." }, { status: 400 });
  const d = parsed.data;
  const report = await getReport(d.reportId);
  if (!report) return NextResponse.json({ message: "Report not found." }, { status: 404 });

  await saveLead({ email: d.email, company: d.company, role: d.role, spendBand: d.spendBand, reportId: d.reportId, wantsCall: d.wantsCall, priceAlerts: d.priceAlerts });

  let emailed = false;
  if (process.env.RESEND_API_KEY && process.env.EMAIL_FROM) {
    const url = `${siteUrl(req)}/r/${d.reportId}`;
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM, to: [d.email], subject: "Your LLM cost report",
        html: `<p>Your Tokentrim report is saved:</p><p><a href="${url}">${url}</a></p>`,
      }),
    }).catch(() => null);
    emailed = !!res?.ok;
  }
  return NextResponse.json({ ok: true, emailed });
}