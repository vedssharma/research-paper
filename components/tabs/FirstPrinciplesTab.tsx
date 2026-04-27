"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { FirstPrinciple } from "@/lib/parseAnalysis";

export function FirstPrinciplesTab({ principles }: { principles: FirstPrinciple[] }) {
  return (
    <div className="space-y-4">
      <p className="text-slate-500 text-sm">
        Each concept is explained from scratch — analogy first, then deeper into the math and connection to the paper.
      </p>
      <Accordion type="multiple" className="space-y-2">
        {principles.map((p, i) => (
          <AccordionItem
            key={i}
            value={`item-${i}`}
            className="border border-slate-200 rounded-xl px-4 overflow-hidden"
          >
            <AccordionTrigger className="text-left font-semibold text-slate-800 hover:no-underline py-4">
              <span className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-lg bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center flex-shrink-0">
                  {i + 1}
                </span>
                {p.concept}
              </span>
            </AccordionTrigger>
            <AccordionContent className="pb-5 space-y-4">
              <div className="bg-amber-50 border border-amber-100 rounded-lg p-4">
                <p className="text-xs text-amber-600 uppercase tracking-wider font-semibold mb-1">Analogy</p>
                <p className="text-slate-700 leading-relaxed">{p.analogy}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider font-semibold mb-1">Deeper Explanation</p>
                <p className="text-slate-700 leading-relaxed">{p.deeperExplanation}</p>
              </div>
              <div className="bg-indigo-50 border border-indigo-100 rounded-lg p-4">
                <p className="text-xs text-indigo-600 uppercase tracking-wider font-semibold mb-1">In This Paper</p>
                <p className="text-slate-700 leading-relaxed">{p.connectionToPaper}</p>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
