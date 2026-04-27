"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { PaperAnalysis } from "@/lib/parseAnalysis";

export function OverviewTab({ analysis }: { analysis: PaperAnalysis }) {
  return (
    <div className="space-y-6">
      <Card className="border-indigo-100 bg-indigo-50/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-indigo-700 text-sm font-semibold uppercase tracking-wider">TL;DR</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-slate-800 text-lg leading-relaxed">{analysis.tldr}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-slate-700 text-sm font-semibold uppercase tracking-wider">Key Contributions</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-3">
            {analysis.contributions.map((c, i) => (
              <li key={i} className="flex gap-3">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center mt-0.5">
                  {i + 1}
                </span>
                <p className="text-slate-700 leading-relaxed">{c}</p>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
