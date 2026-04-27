"use client";

import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";

const STEPS = [
  "Fetching paper…",
  "Extracting text…",
  "Analyzing with Claude…",
  "Building visualizations…",
];

const EXAMPLE_URLS = [
  { label: "Attention Is All You Need", url: "https://arxiv.org/abs/1706.03762" },
  { label: "GPT-4 Technical Report", url: "https://arxiv.org/abs/2303.08774" },
  { label: "LoRA", url: "https://arxiv.org/abs/2106.09685" },
];

export function PaperInput() {
  const router = useRouter();
  const [mode, setMode] = useState<"url" | "upload">("url");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped?.type === "application/pdf") {
      setFile(dropped);
      setError("");
    } else {
      setError("Only PDF files are supported.");
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const picked = e.target.files?.[0];
    if (picked) { setFile(picked); setError(""); }
  };

  const submit = async () => {
    setError("");
    setLoading(true);
    setStep(0);

    const ticker = setInterval(() => {
      setStep((s) => Math.min(s + 1, STEPS.length - 1));
    }, 4000);

    try {
      const form = new FormData();
      if (mode === "url") {
        if (!url.trim()) throw new Error("Please enter a URL.");
        form.append("url", url.trim());
      } else {
        if (!file) throw new Error("Please select a PDF.");
        form.append("file", file);
      }

      const res = await fetch("/api/process", { method: "POST", body: form });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error ?? "Processing failed");
      router.push(`/paper/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setLoading(false);
    } finally {
      clearInterval(ticker);
    }
  };

  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <div className="w-full max-w-2xl mx-auto space-y-6">
      {/* Mode toggle */}
      <div className="flex rounded-lg border border-slate-200 p-1 bg-slate-50 gap-1">
        {(["url", "upload"] as const).map((m) => (
          <button
            key={m}
            onClick={() => { setMode(m); setError(""); }}
            className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${
              mode === m
                ? "bg-white shadow-sm text-slate-900"
                : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {m === "url" ? "Paste URL" : "Upload PDF"}
          </button>
        ))}
      </div>

      {/* URL input */}
      {mode === "url" && (
        <div className="space-y-3">
          <Input
            value={url}
            onChange={(e) => { setUrl(e.target.value); setError(""); }}
            placeholder="https://arxiv.org/abs/1706.03762"
            className="h-12 text-base"
            onKeyDown={(e) => e.key === "Enter" && !loading && submit()}
            disabled={loading}
          />
          <div className="flex flex-wrap gap-2">
            <span className="text-xs text-slate-400 self-center">Try:</span>
            {EXAMPLE_URLS.map(({ label, url: u }) => (
              <button
                key={u}
                onClick={() => setUrl(u)}
                className="text-xs px-2 py-1 rounded-full bg-indigo-50 text-indigo-600 hover:bg-indigo-100 transition-colors"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* File upload */}
      {mode === "upload" && (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
            dragging
              ? "border-indigo-400 bg-indigo-50"
              : "border-slate-200 hover:border-indigo-300 hover:bg-slate-50"
          }`}
        >
          <input ref={fileRef} type="file" accept=".pdf" className="hidden" onChange={handleFileChange} />
          {file ? (
            <div className="space-y-1">
              <p className="text-slate-700 font-medium">{file.name}</p>
              <p className="text-slate-400 text-sm">{(file.size / 1024 / 1024).toFixed(1)} MB · click to change</p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="text-4xl">📄</div>
              <p className="text-slate-600 font-medium">Drop PDF here or click to browse</p>
              <p className="text-slate-400 text-sm">Supports PDF files up to 50 MB</p>
            </div>
          )}
        </div>
      )}

      {/* Error */}
      {error && <p className="text-red-500 text-sm">{error}</p>}

      {/* Loading state */}
      {loading && (
        <div className="space-y-2">
          <Progress value={progress} className="h-2" />
          <p className="text-slate-500 text-sm text-center animate-pulse">{STEPS[step]}</p>
        </div>
      )}

      {/* Submit */}
      <Button
        onClick={submit}
        disabled={loading || (mode === "url" ? !url.trim() : !file)}
        className="w-full h-12 text-base bg-indigo-600 hover:bg-indigo-700 text-white"
      >
        {loading ? "Analyzing…" : "Analyze Paper"}
      </Button>
    </div>
  );
}
