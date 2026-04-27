import { notFound } from "next/navigation";
import { AnalysisDashboard } from "@/components/AnalysisDashboard";
import type { PaperAnalysis } from "@/lib/parseAnalysis";

async function fetchAnalysis(id: string): Promise<PaperAnalysis | null> {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";
  const res = await fetch(`${baseUrl}/api/process?id=${id}`, { cache: "no-store" });
  if (!res.ok) return null;
  return res.json();
}

export default async function PaperPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const analysis = await fetchAnalysis(id);

  if (!analysis) notFound();

  return <AnalysisDashboard analysis={analysis} />;
}
