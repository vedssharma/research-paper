import { z } from "zod";

export const FlashcardSchema = z.object({
  term: z.string(),
  definition: z.string(),
  example: z.string().optional(),
});

export const MindMapNodeSchema = z.object({
  id: z.string(),
  label: z.string(),
  group: z.enum(["concept", "method", "result", "dataset", "model", "other"]),
  detail: z.string().optional(),
});

export const MindMapEdgeSchema = z.object({
  source: z.string(),
  target: z.string(),
  label: z.string().optional(),
});

export const FirstPrincipleSchema = z.object({
  concept: z.string(),
  analogy: z.string(),
  deeperExplanation: z.string(),
  connectionToPaper: z.string(),
});

export const FigureSchema = z.object({
  ref: z.string(),
  description: z.string(),
  significance: z.string(),
  imageUrl: z.string().optional(),
});

export const PaperAnalysisSchema = z.object({
  title: z.string(),
  authors: z.string(),
  tldr: z.string(),
  contributions: z.array(z.string()),
  flashcards: z.array(FlashcardSchema),
  mindmap: z.object({
    nodes: z.array(MindMapNodeSchema),
    edges: z.array(MindMapEdgeSchema),
  }),
  firstPrinciples: z.array(FirstPrincipleSchema),
  figures: z.array(FigureSchema),
});

export type PaperAnalysis = z.infer<typeof PaperAnalysisSchema>;
export type Flashcard = z.infer<typeof FlashcardSchema>;
export type MindMapNode = z.infer<typeof MindMapNodeSchema>;
export type MindMapEdge = z.infer<typeof MindMapEdgeSchema>;
export type FirstPrinciple = z.infer<typeof FirstPrincipleSchema>;
export type Figure = z.infer<typeof FigureSchema>;
