/**
 * Search Service – orchestrates document retrieval and AI answer generation.
 * Swap ragAdapter for a real backend by updating lib/adapters/ragAdapter.ts.
 */

import { ragAdapter, type RagSearchRequest } from "@/lib/adapters/ragAdapter";
import { anthropic, MODEL } from "@/lib/anthropic";
import type { SearchResponse } from "@/types";

export async function searchKnowledge(
  query: string,
  filters?: RagSearchRequest["filters"]
): Promise<SearchResponse> {
  // 1. Retrieve relevant documents
  const { results } = await ragAdapter.searchDocuments({ query, filters, topK: 4 });

  if (results.length === 0) {
    return {
      answer:
        "関連する資料が見つかりませんでした。別のキーワードで検索するか、絞り込み条件を変更してみてください。",
      sources: [],
      results: [],
    };
  }

  // 2. Build context for Claude
  const context = results
    .map(
      (r, i) =>
        `[資料${i + 1}：「${r.document.title}」（${r.document.type}）]\n${r.document.content}`
    )
    .join("\n\n---\n\n");

  // 3. Generate answer with Claude
  const message = await anthropic.messages.create({
    model: MODEL,
    max_tokens: 800,
    system: `あなたは日本の食品卸売会社の営業支援AIです。
社内資料をもとに営業担当者の質問に答えてください。
回答は実用的・具体的で、提案や商談ですぐに使える内容にしてください。
必ず[資料N]の形式で出典を引用してください。
資料にない情報は「資料には記載がありません」と正直に伝えてください。
回答は400字以内の日本語で。`,
    messages: [
      {
        role: "user",
        content: `以下の社内資料をもとに、この質問に答えてください。\n\n質問：「${query}」\n\n${context}`,
      },
    ],
  });

  const answer =
    message.content[0].type === "text" ? message.content[0].text : "";

  return {
    answer,
    sources: results.map((r) => r.document),
    results,
  };
}
