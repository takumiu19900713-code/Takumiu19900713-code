/**
 * RAG Service – Retrieval-Augmented Generation abstraction layer.
 *
 * Currently uses mock keyword-based retrieval against MOCK_DOCUMENTS.
 * To connect a real RAG backend (e.g., a vector database + embeddings API),
 * replace `mockRetrieve` with a call to your RAG endpoint while keeping the
 * same interface: (query: string) => Promise<RetrievedDocument[]>
 */

import type { Document, SearchResult } from "@/types";
import { MOCK_DOCUMENTS } from "@/lib/mock-data";

export interface RetrievedDocument {
  document: Document;
  relevanceScore: number;
  matchedSnippet: string;
}

// ─── Mock Retrieval (replace with real RAG API call) ─────────────────────────

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2);
}

function scoreDocument(doc: Document, queryTokens: string[]): number {
  const searchableText = [
    doc.title,
    doc.excerpt,
    doc.content,
    doc.tags.join(" "),
  ]
    .join(" ")
    .toLowerCase();

  let score = 0;
  for (const token of queryTokens) {
    const re = new RegExp(token, "gi");
    const matches = searchableText.match(re);
    if (matches) {
      // title matches worth more
      const titleMatches = doc.title.toLowerCase().match(re) ?? [];
      score += matches.length + titleMatches.length * 2;
    }
  }
  return score;
}

function extractSnippet(content: string, queryTokens: string[]): string {
  const lines = content.split("\n").filter((l) => l.trim().length > 20);
  for (const line of lines) {
    const lower = line.toLowerCase();
    if (queryTokens.some((t) => lower.includes(t))) {
      return line.trim().slice(0, 200) + (line.length > 200 ? "…" : "");
    }
  }
  return lines[0]?.slice(0, 200) ?? content.slice(0, 200);
}

/**
 * Retrieve relevant documents for a query.
 * SWAP THIS for a real vector search / RAG API call in production.
 */
export async function retrieveDocuments(
  query: string,
  topK = 4
): Promise<RetrievedDocument[]> {
  // TODO: Replace with real RAG API:
  // const response = await fetch("/api/rag/retrieve", {
  //   method: "POST",
  //   body: JSON.stringify({ query, top_k: topK }),
  // });
  // return response.json();

  const queryTokens = tokenize(query);

  const scored = MOCK_DOCUMENTS.map((doc) => ({
    document: doc,
    relevanceScore: scoreDocument(doc, queryTokens),
    matchedSnippet: extractSnippet(doc.content, queryTokens),
  }))
    .filter((r) => r.relevanceScore > 0)
    .sort((a, b) => b.relevanceScore - a.relevanceScore)
    .slice(0, topK);

  // Normalise scores to 0-1
  const maxScore = scored[0]?.relevanceScore ?? 1;
  return scored.map((r) => ({
    ...r,
    relevanceScore: Math.min(1, r.relevanceScore / maxScore),
  }));
}

// Convert to SearchResult shape for API responses
export function toSearchResults(retrieved: RetrievedDocument[]): SearchResult[] {
  return retrieved.map((r) => ({
    document: r.document,
    relevanceScore: r.relevanceScore,
    matchedSnippet: r.matchedSnippet,
  }));
}
