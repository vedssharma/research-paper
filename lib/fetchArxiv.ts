import { parse as parseHtml } from "node-html-parser";
import { extractTextFromBuffer } from "./extractPdf";

// Accepts both arxiv.org/abs/ID and arxiv.org/pdf/ID
export function parseArxivId(url: string): string | null {
  const match = url.match(/arxiv\.org\/(?:abs|pdf)\/([0-9]{4}\.[0-9]+(?:v\d+)?)/i);
  return match ? match[1] : null;
}

export async function fetchArxivText(url: string): Promise<string> {
  const id = parseArxivId(url);
  if (!id) throw new Error("Could not parse arxiv ID from URL");

  const pdfUrl = `https://arxiv.org/pdf/${id}.pdf`;
  const res = await fetch(pdfUrl, {
    headers: { "User-Agent": "ResearchPaperCompanion/1.0" },
  });
  if (!res.ok) throw new Error(`Failed to fetch arxiv PDF: ${res.status}`);

  const buffer = Buffer.from(await res.arrayBuffer());
  return extractTextFromBuffer(buffer);
}

export async function fetchArxivFigures(
  arxivId: string
): Promise<{ ref: string; imageUrl: string }[]> {
  try {
    const htmlUrl = `https://arxiv.org/html/${arxivId}`;
    const res = await fetch(htmlUrl, {
      headers: { "User-Agent": "ResearchPaperCompanion/1.0" },
    });
    if (!res.ok) return [];

    const html = await res.text();
    const root = parseHtml(html);
    const results: { ref: string; imageUrl: string }[] = [];

    for (const fig of root.querySelectorAll("figure")) {
      const img = fig.querySelector("img");
      const caption = fig.querySelector("figcaption");
      if (!img || !caption) continue;

      const captionText = caption.text;
      const numMatch = captionText.match(/(?:figure|fig\.?)\s*(\d+)/i);
      if (!numMatch) continue;

      let src = img.getAttribute("src") ?? "";
      if (!src) continue;
      if (!src.startsWith("http")) {
        src = `https://arxiv.org/html/${arxivId}/${src}`;
      }

      results.push({ ref: `Figure ${numMatch[1]}`, imageUrl: src });
    }

    return results;
  } catch {
    return [];
  }
}
