import { extractTextFromBuffer } from "./extractPdf";

// Accepts https://huggingface.co/papers/ARXIV_ID
export function parseHuggingFaceArxivId(url: string): string | null {
  const match = url.match(/huggingface\.co\/papers\/([0-9]{4}\.[0-9]+(?:v\d+)?)/i);
  return match ? match[1] : null;
}

export async function fetchHuggingFaceText(url: string): Promise<string> {
  const arxivId = parseHuggingFaceArxivId(url);
  if (!arxivId) throw new Error("Could not parse arxiv ID from HuggingFace URL");

  // HF paper pages link to arxiv; we just pull the arxiv PDF directly
  const pdfUrl = `https://arxiv.org/pdf/${arxivId}.pdf`;
  const res = await fetch(pdfUrl, {
    headers: { "User-Agent": "ResearchPaperCompanion/1.0" },
  });
  if (!res.ok) throw new Error(`Failed to fetch paper PDF: ${res.status}`);

  const buffer = Buffer.from(await res.arrayBuffer());
  return extractTextFromBuffer(buffer);
}
