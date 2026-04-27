"use client";

import { useState } from "react";
import type { Flashcard } from "@/lib/parseAnalysis";

function FlipCard({ card }: { card: Flashcard }) {
  const [flipped, setFlipped] = useState(false);

  return (
    <div
      className="perspective h-48 cursor-pointer"
      onClick={() => setFlipped((f) => !f)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && setFlipped((f) => !f)}
      aria-label={`Flashcard: ${card.term}. Press to flip.`}
    >
      <div className={`relative w-full h-full preserve-3d transition-transform duration-500 ${flipped ? "rotate-y-180" : ""}`}>
        {/* Front */}
        <div className="absolute inset-0 backface-hidden rounded-xl border border-slate-200 bg-white shadow-sm flex flex-col items-center justify-center p-6 text-center">
          <p className="text-xs text-indigo-500 uppercase tracking-wider font-medium mb-2">Term</p>
          <p className="text-slate-900 font-semibold text-lg leading-snug">{card.term}</p>
          <p className="text-slate-400 text-xs mt-4">Click to reveal</p>
        </div>
        {/* Back */}
        <div className="absolute inset-0 backface-hidden rotate-y-180 rounded-xl border border-indigo-100 bg-indigo-50 shadow-sm flex flex-col p-6">
          <p className="text-xs text-indigo-500 uppercase tracking-wider font-medium mb-2 flex-shrink-0">Definition</p>
          <div
            className="overflow-y-auto flex-1 space-y-2"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-slate-800 text-sm leading-relaxed">{card.definition}</p>
            {card.example && (
              <>
                <p className="text-xs text-slate-400 uppercase tracking-wider font-medium mt-3 mb-1">Example</p>
                <p className="text-slate-600 text-xs leading-relaxed italic">{card.example}</p>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function FlashcardsTab({ flashcards }: { flashcards: Flashcard[] }) {
  return (
    <div className="space-y-4">
      <p className="text-slate-500 text-sm">Click any card to flip it. {flashcards.length} terms total.</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {flashcards.map((card, i) => (
          <FlipCard key={i} card={card} />
        ))}
      </div>
    </div>
  );
}
