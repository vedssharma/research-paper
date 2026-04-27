"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { OverviewTab } from "@/components/tabs/OverviewTab";
import { FlashcardsTab } from "@/components/tabs/FlashcardsTab";
import { MindMapTab } from "@/components/tabs/MindMapTab";
import { FirstPrinciplesTab } from "@/components/tabs/FirstPrinciplesTab";
import { FiguresTab } from "@/components/tabs/FiguresTab";
import type { PaperAnalysis } from "@/lib/parseAnalysis";
import Link from "next/link";

const TABS = [
  { id: "overview",         label: "Overview" },
  { id: "flashcards",       label: "Flashcards" },
  { id: "mindmap",          label: "Mind Map" },
  { id: "firstprinciples",  label: "First Principles" },
  { id: "figures",          label: "Figures" },
] as const;

export function AnalysisDashboard({ analysis, sourceUrl }: { analysis: PaperAnalysis; sourceUrl?: string }) {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 px-4 py-6">
        <div className="max-w-5xl mx-auto space-y-2">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="space-y-1 flex-1 min-w-0">
              <h1 className="text-xl font-bold text-slate-900 leading-snug">{analysis.title}</h1>
              <p className="text-slate-500 text-sm">{analysis.authors}</p>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              {sourceUrl && (
                <a
                  href={sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-indigo-600 hover:text-indigo-800 border border-indigo-200 hover:border-indigo-400 rounded-lg px-3 py-1.5 transition-colors"
                >
                  View original ↗
                </a>
              )}
              <Link
                href="/"
                className="text-sm text-slate-500 hover:text-slate-700 border border-slate-200 hover:border-slate-400 rounded-lg px-3 py-1.5 transition-colors"
              >
                ← New paper
              </Link>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <Badge variant="secondary" className="text-xs">{analysis.flashcards.length} flashcards</Badge>
            <Badge variant="secondary" className="text-xs">{analysis.mindmap.nodes.length} concepts</Badge>
            <Badge variant="secondary" className="text-xs">{analysis.firstPrinciples.length} principles</Badge>
            {analysis.figures.length > 0 && (
              <Badge variant="secondary" className="text-xs">{analysis.figures.length} figures</Badge>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-5xl mx-auto px-4 py-8">
        <Tabs defaultValue="overview">
          <TabsList className="mb-6 flex-wrap h-auto gap-1 bg-white border border-slate-200 p-1 rounded-xl">
            {TABS.map((t) => (
              <TabsTrigger
                key={t.id}
                value={t.id}
                className="rounded-lg text-sm data-[state=active]:bg-indigo-600 data-[state=active]:text-white"
              >
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="overview">
            <OverviewTab analysis={analysis} />
          </TabsContent>
          <TabsContent value="flashcards">
            <FlashcardsTab flashcards={analysis.flashcards} />
          </TabsContent>
          <TabsContent value="mindmap">
            <MindMapTab nodes={analysis.mindmap.nodes} edges={analysis.mindmap.edges} />
          </TabsContent>
          <TabsContent value="firstprinciples">
            <FirstPrinciplesTab principles={analysis.firstPrinciples} />
          </TabsContent>
          <TabsContent value="figures">
            <FiguresTab figures={analysis.figures} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
