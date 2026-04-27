# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # start dev server at localhost:3000
npm run build    # production build + TypeScript check
npm run start    # run production build
```

There are no tests or a linter configured.

## Environment

Requires `.env.local`:
```
ANTHROPIC_API_KEY=sk-ant-...
NEXT_PUBLIC_BASE_URL=http://localhost:3000
```

## Architecture

**Request flow:**
1. User submits a URL or PDF via `components/PaperInput.tsx`
2. `POST /api/process` extracts text from the paper and calls Claude
3. The analysis is cached in a server-side `Map<string, PaperAnalysis>` (in-memory, resets on server restart)
4. Client is redirected to `/paper/[id]`, which fetches the cached result via `GET /api/process?id=`

**Paper ingestion (`lib/`):**
- `fetchArxiv.ts` — parses arxiv IDs from URLs, fetches the PDF, and (separately) scrapes figure images from the arxiv HTML version at `arxiv.org/html/{id}`
- `fetchHuggingFace.ts` — parses HF paper URLs, which always link to arxiv, then delegates to the arxiv PDF fetch
- `extractPdf.ts` — wraps `pdf-parse@1.1.1` (must stay pinned to v1; v2 has a completely different API). Text is capped at 40k chars before being sent to Claude.

**AI analysis (`lib/analyzeWithClaude.ts`):**
- Single non-streaming call to `claude-sonnet-4-6` with `max_tokens: 16000`
- Returns a structured JSON object validated by `lib/parseAnalysis.ts` (Zod schemas)
- Claude sometimes wraps the JSON in code fences — the parser handles both closed fences and truncated/unclosed ones
- After the Claude call, figure image URLs from arxiv HTML are merged into the `figures` array by matching `ref` strings (e.g. `"Figure 1"`)

**Data schema (`lib/parseAnalysis.ts`):**
The `PaperAnalysis` type is the single source of truth shared between the API and all UI tabs:
- `tldr`, `contributions` → Overview tab
- `flashcards: { term, definition, example }[]` → Flashcards tab (flip animation)
- `mindmap: { nodes, edges }[]` → Mind Map tab (`@xyflow/react`)
- `firstPrinciples: { concept, analogy, deeperExplanation, connectionToPaper }[]` → First Principles tab
- `figures: { ref, description, significance, imageUrl? }[]` → Figures tab (imageUrl populated from arxiv HTML scraping)

**UI (`components/`):**
- `AnalysisDashboard.tsx` — top-level tabbed shell rendered at `/paper/[id]`
- `components/tabs/` — one file per tab; all are client components (`"use client"`)
- `components/ui/` — shadcn/ui primitives (Tabs, Card, Badge, Button, Input, Progress, Accordion)
- Mind map uses `@xyflow/react`; node colors are keyed by `group` field (`concept | method | result | dataset | model | other`)
- Flashcard flip is pure CSS 3D transform via classes in `globals.css` (`.perspective`, `.preserve-3d`, `.backface-hidden`, `.rotate-y-180`)

## Known constraints

- **`pdf-parse` must stay at `^1.1.1`** — v2 is a complete rewrite with a class-based API that breaks the current import
- **In-memory cache** — analyzed papers are lost on server restart; re-submitting the same URL re-runs the full Claude call
- **No database** — intentional; adding persistence would require wiring up a store and updating both route handlers
- **`serverExternalPackages: ["pdf-parse"]`** in `next.config.ts` keeps pdf-parse out of the Turbopack bundle; removing it causes a module resolution error in dev
- arxiv figure images require `arxiv.org` to be in `next.config.ts` `images.remotePatterns`
