import Anthropic from "@anthropic-ai/sdk";
import { PaperAnalysisSchema, type PaperAnalysis } from "./parseAnalysis";

const client = new Anthropic();

const SYSTEM_PROMPT = `You are an expert research paper analyst. Given the text of a research paper, you analyze it thoroughly and return a structured JSON object.

Your analysis must be accurate, educational, and accessible. Always return valid JSON — no prose before or after the JSON block.`;

const buildUserPrompt = (paperText: string) => `Analyze the following research paper and return a JSON object with EXACTLY this structure:

{
  "title": "Full paper title",
  "authors": "Author names as a string",
  "tldr": "2-3 sentence plain-English summary of what this paper does and why it matters",
  "contributions": ["Key contribution 1", "Key contribution 2", ...],
  "flashcards": [
    { "term": "Technical term", "definition": "Clear definition", "example": "Concrete example or use case" },
    ...
  ],
  "mindmap": {
    "nodes": [
      { "id": "unique_id", "label": "Short label", "group": "concept|method|result|dataset|model|other", "detail": "1-2 sentence detail shown on hover" },
      ...
    ],
    "edges": [
      { "source": "node_id", "target": "node_id", "label": "relationship" },
      ...
    ]
  },
  "firstPrinciples": [
    {
      "concept": "Core concept name",
      "analogy": "Simple real-world analogy that makes it intuitive",
      "deeperExplanation": "More technical explanation building on the analogy",
      "connectionToPaper": "How this concept is specifically used in this paper"
    },
    ...
  ],
  "figures": [
    { "ref": "Figure 1", "description": "What this figure shows", "significance": "Why this figure matters for the paper's argument" },
    ...
  ]
}

Guidelines:
- flashcards: 8-15 cards covering all key jargon and techniques
- mindmap: 10-20 nodes, 15-30 edges; nodes should capture the paper's main concepts and their relationships
- firstPrinciples: 4-7 core concepts, each explained from scratch with an analogy
- figures: extract from figure/table captions in the paper; if none found, return []
- contributions: 3-6 bullet points

Paper text:
---
${paperText}
---

Return only the JSON object, nothing else.`;

export async function analyzeWithClaude(paperText: string): Promise<PaperAnalysis> {
  const message = await client.messages.create({
    model: "claude-sonnet-4-6",
    max_tokens: 16000,
    system: SYSTEM_PROMPT,
    messages: [
      {
        role: "user",
        content: buildUserPrompt(paperText),
      },
    ],
  });

  const rawText = message.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("");

  // Extract JSON: handle closed fence, unclosed fence, or bare JSON
  let jsonText: string;
  const closedFence = rawText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  if (closedFence) {
    jsonText = closedFence[1].trim();
  } else {
    // Strip only the opening fence line if present (truncated response)
    jsonText = rawText.replace(/^```(?:json)?\s*\n?/, "").trim();
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    throw new Error("Claude returned non-JSON response: " + rawText.slice(0, 200));
  }

  return PaperAnalysisSchema.parse(parsed);
}
