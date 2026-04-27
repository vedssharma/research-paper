import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { analyzeWithClaude } from "@/lib/analyzeWithClaude";
import { fetchArxivText, fetchArxivFigures, parseArxivId } from "@/lib/fetchArxiv";
import { fetchHuggingFaceText, parseHuggingFaceArxivId } from "@/lib/fetchHuggingFace";
import { extractTextFromBuffer } from "@/lib/extractPdf";
import type { PaperAnalysis } from "@/lib/parseAnalysis";

// In-memory store keyed by hash — survives within a single server instance
const cache = new Map<string, PaperAnalysis>();

export const maxDuration = 120; // seconds

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const result = cache.get(id);
  if (!result) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json(result);
}

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") ?? "";
    let paperText: string;
    let inputKey: string;
    let arxivId: string | null = null;

    if (contentType.includes("multipart/form-data")) {
      const form = await req.formData();
      const file = form.get("file");
      const url = form.get("url");

      if (url && typeof url === "string") {
        ({ paperText, inputKey, arxivId } = await resolveUrl(url));
      } else if (file && file instanceof Blob) {
        const buffer = Buffer.from(await file.arrayBuffer());
        paperText = await extractTextFromBuffer(buffer);
        inputKey = crypto.createHash("sha256").update(buffer).digest("hex");
      } else {
        return NextResponse.json({ error: "Provide a URL or PDF file" }, { status: 400 });
      }
    } else {
      const body = await req.json();
      if (!body.url) return NextResponse.json({ error: "Provide a url field" }, { status: 400 });
      ({ paperText, inputKey, arxivId } = await resolveUrl(body.url));
    }

    // Return cached result if already processed
    if (cache.has(inputKey)) {
      return NextResponse.json({ id: inputKey });
    }

    const [analysis, figureImages] = await Promise.all([
      analyzeWithClaude(paperText),
      arxivId ? fetchArxivFigures(arxivId) : Promise.resolve([]),
    ]);

    // Merge image URLs into the figures array by matching ref strings
    if (figureImages.length > 0) {
      const imageMap = new Map(figureImages.map((f) => [f.ref.toLowerCase(), f.imageUrl]));
      analysis.figures = analysis.figures.map((fig) => ({
        ...fig,
        imageUrl: imageMap.get(fig.ref.toLowerCase()) ?? fig.imageUrl,
      }));
    }

    cache.set(inputKey, analysis);
    return NextResponse.json({ id: inputKey });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

async function resolveUrl(url: string): Promise<{ paperText: string; inputKey: string; arxivId: string | null }> {
  let paperText: string;
  let arxivId: string | null = null;

  const directArxivId = parseArxivId(url);
  const hfArxivId = parseHuggingFaceArxivId(url);

  if (directArxivId) {
    arxivId = directArxivId;
    paperText = await fetchArxivText(url);
  } else if (hfArxivId) {
    arxivId = hfArxivId;
    paperText = await fetchHuggingFaceText(url);
  } else {
    throw new Error("Unsupported URL — paste an arxiv.org or huggingface.co/papers link");
  }

  const inputKey = crypto.createHash("sha256").update(url.trim()).digest("hex").slice(0, 16);
  return { paperText, inputKey, arxivId };
}
