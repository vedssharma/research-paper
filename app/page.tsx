import { PaperInput } from "@/components/PaperInput";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 to-white flex flex-col items-center justify-center px-4 py-16">
      <div className="w-full max-w-2xl space-y-10">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 text-sm font-medium px-4 py-1.5 rounded-full">
            <span>✦</span> AI-powered research companion
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-slate-900">
            Understand any paper,<br />
            <span className="text-indigo-600">deeply.</span>
          </h1>
          <p className="text-slate-500 text-lg max-w-lg mx-auto">
            Paste an arxiv or Hugging Face link — or upload a PDF — and get instant
            flashcards, a mind map, first-principles breakdowns, and figure explainers.
          </p>
        </div>

        <PaperInput />

        {/* Feature pills */}
        <div className="flex flex-wrap justify-center gap-3 text-sm text-slate-500">
          {["Flashcards", "Mind Map", "First Principles", "Figure Explainers", "Key Contributions"].map((f) => (
            <span key={f} className="flex items-center gap-1.5 bg-white border border-slate-200 px-3 py-1.5 rounded-full shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 inline-block" />
              {f}
            </span>
          ))}
        </div>
      </div>
    </main>
  );
}
