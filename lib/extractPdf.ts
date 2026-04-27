import pdfParse from "pdf-parse";

export async function extractTextFromBuffer(buffer: Buffer): Promise<string> {
  const data = await pdfParse(buffer);
  return data.text.slice(0, 40000); // cap at ~40k chars to leave room for large JSON output
}
