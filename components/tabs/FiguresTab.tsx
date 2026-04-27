"use client";

import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Figure } from "@/lib/parseAnalysis";

export function FiguresTab({ figures }: { figures: Figure[] }) {
  if (figures.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center space-y-3">
        <div className="text-4xl">📊</div>
        <p className="text-slate-500">No figure captions were detected in this paper.</p>
        <p className="text-slate-400 text-sm">This can happen with papers that use image-based PDFs rather than text.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <p className="text-slate-500 text-sm">{figures.length} figure{figures.length !== 1 ? "s" : ""} extracted from the paper.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {figures.map((fig, i) => (
          <Card key={i} className="border-slate-200 overflow-hidden">
            {/* Figure image */}
            {fig.imageUrl ? (
              <div className="relative w-full bg-slate-50 border-b border-slate-100 flex items-center justify-center p-4">
                <div className="relative w-full" style={{ minHeight: 160 }}>
                  <Image
                    src={fig.imageUrl}
                    alt={fig.ref}
                    width={600}
                    height={400}
                    className="w-full h-auto object-contain rounded"
                    unoptimized
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                </div>
              </div>
            ) : (
              <div className="w-full bg-slate-50 border-b border-slate-100 flex items-center justify-center h-28 text-slate-300">
                <span className="text-3xl">📈</span>
              </div>
            )}

            <CardHeader className="pb-2 flex flex-row items-center gap-3 pt-4">
              <Badge variant="secondary" className="bg-slate-100 text-slate-600 font-mono text-xs flex-shrink-0">
                {fig.ref}
              </Badge>
              <CardTitle className="text-sm font-semibold text-slate-700 leading-snug">
                What it shows
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-slate-700 text-sm leading-relaxed">{fig.description}</p>
              <div className="bg-green-50 border border-green-100 rounded-lg p-3">
                <p className="text-xs text-green-600 uppercase tracking-wider font-semibold mb-1">Why it matters</p>
                <p className="text-slate-600 text-sm leading-relaxed">{fig.significance}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
