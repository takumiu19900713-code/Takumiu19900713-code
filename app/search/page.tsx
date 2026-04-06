"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Search, Sparkles, FileText, BookOpen, ChevronRight, Filter } from "lucide-react";
import type { SearchResponse, Document } from "@/types";
import { cn } from "@/lib/utils";

const SUGGESTED_QUERIES = [
  "西友向け 冷凍食品 春の提案事例",
  "明治ギリシャヨーグルト NPD の提案トーク",
  "ガセリ菌 棚替え提案 成功事例",
  "バイヤー 価格交渉 トークスクリプト",
  "2026年春 重点商品と販促条件",
  "乳製品 市場データ トレンド",
];

const docTypeStyles: Record<string, string> = {
  proposal: "bg-blue-100 text-blue-700 border-blue-200",
  "product-info": "bg-green-100 text-green-700 border-green-200",
  "pricing-sheet": "bg-emerald-100 text-emerald-700 border-emerald-200",
  "campaign-brief": "bg-amber-100 text-amber-700 border-amber-200",
  "training-doc": "bg-purple-100 text-purple-700 border-purple-200",
  "case-study": "bg-orange-100 text-orange-700 border-orange-200",
  "market-research": "bg-cyan-100 text-cyan-700 border-cyan-200",
};

const docTypeLabel: Record<string, string> = {
  proposal: "提案書",
  "product-info": "商品情報",
  "pricing-sheet": "価格表",
  "campaign-brief": "販促企画書",
  "training-doc": "トレーニング",
  "case-study": "成功事例",
  "market-research": "市場データ",
};

function DocBadge({ type }: { type: Document["type"] }) {
  return (
    <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0 shrink-0", docTypeStyles[type] ?? "bg-slate-100 text-slate-600")}>
      {docTypeLabel[type] ?? type}
    </Badge>
  );
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SearchResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filterCustomer, setFilterCustomer] = useState("");
  const [filterDocType, setFilterDocType] = useState("");

  async function handleSearch(q?: string) {
    const sq = q ?? query;
    if (!sq.trim()) return;
    if (q) setQuery(q);
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: sq, filters: { customer: filterCustomer || undefined, documentType: filterDocType || undefined } }),
      });
      if (!res.ok) throw new Error();
      setResult(await res.json());
    } catch {
      setError("検索に失敗しました。APIキーを確認してください。");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col flex-1">
      <Header title="AIナレッジ検索" subtitle="社内資料・提案書・成功事例を自然言語で横断検索" />
      <div className="flex-1 p-5 flex flex-col gap-4">

        {/* Search Box */}
        <Card className="border-slate-200">
          <CardContent className="p-4">
            <form onSubmit={(e) => { e.preventDefault(); handleSearch(); }} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="例：西友向け 冷凍食品 春の提案事例を探す"
                  className="pl-9 bg-slate-50 border-slate-200 text-sm"
                />
              </div>
              <Button type="submit" disabled={loading || !query.trim()} className="bg-[#0f2744] hover:bg-[#1a3a5c] text-white">
                <Search className="w-4 h-4 mr-1.5" />
                {loading ? "検索中…" : "検索"}
              </Button>
            </form>

            {/* Filters */}
            <div className="mt-3 flex items-center gap-2">
              <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <Select value={filterCustomer} onValueChange={(v) => setFilterCustomer(v === "_all" ? "" : (v ?? ""))}>
                <SelectTrigger className="h-7 text-xs border-slate-200 w-36">
                  <SelectValue placeholder="顧客で絞り込み" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="_all">すべての顧客</SelectItem>
                  {["イオン", "ライフ", "西友", "マルエツ", "オーケー"].map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={filterDocType} onValueChange={(v) => setFilterDocType(v === "_all" ? "" : (v ?? ""))}>
                <SelectTrigger className="h-7 text-xs border-slate-200 w-36">
                  <SelectValue placeholder="資料種別で絞り込み" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="_all">すべての種別</SelectItem>
                  {Object.entries(docTypeLabel).map(([v, l]) => (
                    <SelectItem key={v} value={v}>{l}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Suggested queries */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {SUGGESTED_QUERIES.map((q) => (
                <button key={q} onClick={() => handleSearch(q)}
                  className="text-[11px] px-2.5 py-1 rounded-full border border-slate-200 text-slate-600 hover:border-blue-300 hover:text-blue-600 hover:bg-blue-50 transition-colors">
                  {q}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">{error}</div>
        )}

        {loading && (
          <div className="grid grid-cols-5 gap-4">
            <div className="col-span-2 space-y-3">
              {[1, 2, 3].map((i) => (
                <Card key={i} className="p-4 space-y-2">
                  <Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-1/3" />
                  <Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-5/6" />
                </Card>
              ))}
            </div>
            <div className="col-span-3">
              <Card className="p-5 space-y-3">
                <Skeleton className="h-5 w-1/3" />
                {[1,2,3,4].map(i => <Skeleton key={i} className="h-3 w-full" />)}
              </Card>
            </div>
          </div>
        )}

        {result && !loading && (
          <div className="grid grid-cols-5 gap-4 flex-1">
            {/* Left: document results */}
            <div className="col-span-2 space-y-2.5">
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
                {result.results.length}件の関連資料
              </p>
              {result.results.map((r, i) => (
                <Card key={r.document.id} className="border-slate-200 hover:border-blue-200 transition-colors cursor-pointer">
                  <CardContent className="p-3.5">
                    <div className="flex items-start gap-2">
                      <div className="w-5 h-5 rounded-full bg-[#0f2744] flex items-center justify-center shrink-0 mt-0.5">
                        <span className="text-[10px] font-bold text-white">{i + 1}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-1.5 mb-1">
                          <p className="text-xs font-semibold text-slate-800 leading-snug">{r.document.title}</p>
                          <DocBadge type={r.document.type} />
                        </div>
                        <p className="text-[11px] text-slate-500 italic line-clamp-3 leading-relaxed">
                          「{r.matchedSnippet}」
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <div className="flex-1 bg-slate-100 rounded-full h-1">
                            <div className="bg-blue-500 h-1 rounded-full" style={{ width: `${Math.round(r.relevanceScore * 100)}%` }} />
                          </div>
                          <span className="text-[10px] text-slate-400">関連度 {Math.round(r.relevanceScore * 100)}%</span>
                        </div>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {r.document.tags.slice(0, 4).map((tag) => (
                            <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded-sm bg-slate-100 text-slate-500">#{tag}</span>
                          ))}
                        </div>
                        <p className="text-[10px] text-slate-400 mt-1.5">{r.document.author} · 更新 {r.document.lastUpdated}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Right: AI answer */}
            <div className="col-span-3">
              <Card className="border-blue-200 bg-gradient-to-b from-blue-50/40 to-white h-full">
                <CardHeader className="pb-2 pt-4 px-5">
                  <CardTitle className="text-sm font-bold text-slate-800 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-500" />
                    AIによる回答
                    <Badge variant="outline" className="text-[10px] px-1.5 bg-blue-50 text-blue-600 border-blue-200">
                      Claude Opus powered
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-5 pb-5">
                  <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                    {result.answer}
                  </div>
                  {result.sources.length > 0 && (
                    <div className="mt-5 pt-4 border-t border-blue-100">
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2.5 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5" />参照した資料
                      </p>
                      <div className="space-y-1.5">
                        {result.sources.map((doc, i) => (
                          <div key={doc.id} className="flex items-center gap-2 p-2 rounded-md bg-white border border-slate-200">
                            <span className="text-[10px] font-bold text-blue-500 w-5">[{i + 1}]</span>
                            <FileText className="w-3 h-3 text-slate-400 shrink-0" />
                            <p className="text-xs text-slate-700 flex-1">{doc.title}</p>
                            <DocBadge type={doc.type} />
                            <ChevronRight className="w-3 h-3 text-slate-300" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {!result && !loading && !error && (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-16">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mb-4">
              <Search className="w-7 h-7 text-blue-400" />
            </div>
            <p className="text-slate-600 font-medium mb-1">社内ナレッジを自然言語で検索</p>
            <p className="text-sm text-slate-400 max-w-sm">
              提案書・商談議事録・成功事例・商品情報・価格表を横断検索。AIが関連資料を要約して即回答します。
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
