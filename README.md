# Paper Companion

An AI-powered research paper companion. Paste an arxiv or Hugging Face link — or upload a PDF — and get an interactive breakdown of the paper instantly.

## Features

- **Flashcards** — key terms and definitions with flip animation
- **Mind Map** — interactive graph of concepts and their relationships
- **First Principles** — core ideas explained from scratch with analogies, then connected back to the paper
- **Figure Explainers** — AI descriptions of each figure's purpose and significance, with the actual figure images for arxiv papers
- **Overview** — TL;DR summary and key contributions

## Setup

1. Get an Anthropic API key from [console.anthropic.com](https://console.anthropic.com)

2. Clone the repo and install dependencies:
   ```bash
   npm install
   ```

3. Create `.env.local`:
   ```
   ANTHROPIC_API_KEY=sk-ant-...
   NEXT_PUBLIC_BASE_URL=http://localhost:3000
   ```

4. Start the dev server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000)

## Usage

**From a URL:** paste an `arxiv.org/abs/...` or `huggingface.co/papers/...` link and click **Analyze Paper**. The app fetches the PDF directly — no download needed.

**From a file:** switch to the Upload tab and drag-and-drop or select a PDF.

Analysis takes 20–60 seconds depending on paper length. Results are cached for the session so revisiting the same paper is instant.

## How it works

1. The PDF is fetched (or uploaded) and parsed into plain text, capped at 40k characters
2. The text is sent to `claude-sonnet-4-6`, which returns a structured JSON object covering all five sections
3. For arxiv papers, figure images are scraped from the arxiv HTML version and merged into the figures list
4. The result is cached server-side and rendered as an interactive dashboard

## Stack

- [Next.js 16](https://nextjs.org) (App Router)
- [Anthropic SDK](https://github.com/anthropic-ai/anthropic-sdk-python) — `claude-sonnet-4-6`
- [@xyflow/react](https://reactflow.dev) — mind map
- [shadcn/ui](https://ui.shadcn.com) — UI components
- [pdf-parse](https://www.npmjs.com/package/pdf-parse) — PDF text extraction
