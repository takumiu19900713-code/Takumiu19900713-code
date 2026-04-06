"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  FileText, Sparkles, TrendingUp, Tag, MessageSquare, BookOpen, Package, ClipboardList, RefreshCw, Share2, Download,
} from "lucide-react";
import type { ProposalResponse, ProductCategory, StrategyMode } from "@/types";
import { MOCK_CUSTOMERS, MOCK_STRATEGY } from "@/lib/mock-data";
import { shareToLine, buildProposalLineText } from "@/lib/utils/lineShare";
import { cn } from "@/lib/utils";

const CATEGORIES: { value: ProductCategory; label: string; emoji: string }[] = [
  { value: "dairy", label: "乳製品", emoji: "🥛" },
  { value: "frozen", label: "冷凍食品", emoji: "🧊" },
  { value: "seasonings", label: "調味料・加工食品", emoji: "🫙" },
  { value: "beverages", label: "飲料", emoji: "🥤" },
  { value: "snacks", label: "菓子・スナック", emoji: "🍿" },
  { value: "daily", label: "日配品", emoji: "🥚" },
];

const STRATEGIES: { value: StrategyMode; label: string; description: string; color: string }[] = [
  { value: "aggressive", label: "🚀 攻め", description: "ボリューム最大化・確約を取りに行く", color: "border-red-200 bg-red-50" },
  { value: "balanced", label: "⚖️ バランス", description: "データと関係性を両立した提案", color: "border-blue-200 bg-blue-50" },
  { value: "relationship", label: "🤝 守り", description: "関係性優先・押しつけない提案", color: "border-green-200 bg-green-50" },
];

type FullProposalResponse = ProposalResponse & { nextVisitMaterials?: string[]; nextActions?: string[] };

export default function ProposalPage() {
  const [customerId, setCustomerId] = useState("");
  const [category, setCategory] = useState<ProductCategory | "">("");
  const [objective, setObjective] = useState("");
  const [strategyMode, setStrategyMode] = useState<StrategyMode>("balanced");
  const [loading, setLoading] = useState(false);
  const [proposal, setProposal] = useState<FullProposalResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const customer = MOCK_CUSTOMERS.find((c) => c.id === customerId);

  async function generate() {
    if (!customerId || !category || !objective.trim()) return;
    setLoading(true); setError(null); setProposal(null);
    try {
      const res = await fetch("/api/proposals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ customerId, category, objective, strategyMode }),
      });
      if (!res.ok) throw new Error();
      setProposal(await res.json());
    } catch {
      setError("提案生成に失敗しました。APIキーを確認してください。");
    } finally {
      setLoading(false);
    }
  }

  const canGenerate = customerId && category && objective.trim().length > 5;

  return (
    <div className="flex flex-col flex-1">
      <Header title="AI提案生成" subtitle="顧客・カテゴリー・目的を入力するだけで、根拠ある提案書を15分で作成" />
      <div className="flex-1 p-5 grid grid-cols-5 gap-5">

        {/* Left: Form */}
        <div className="col-span-2 space-y-4">
          <Card className="border-slate-200">
            <CardHeader className="pb-2 pt-3 px-4">
              <CardTitle className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-slate-500" />
                提案パラメーター設定
              </CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 space-y-4">

              {/* Customer */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-slate-600">顧客 *</Label>
                <Select value={customerId} onValueChange={(v) => setCustomerId(v ?? "")}>
                  <SelectTrigger className="text-sm border-slate-200"><SelectValue placeholder="顧客を選択…" /></SelectTrigger>
                  <SelectContent>
                    {MOCK_CUSTOMERS.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        <div>
                          <p className="text-sm font-medium">{c.chainName}</p>
                          <p className="text-xs text-slate-400">{c.buyerName} · {c.segment}</p>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {customer && (
                  <div className="p-2.5 rounded-md bg-slate-50 border border-slate-200 text-xs">
                    <p className="font-medium text-slate-700">{customer.buyerName}（{customer.buyerTitle}）</p>
                    <p className="text-slate-500 mt-0.5 line-clamp-2">{customer.notes.slice(0, 90)}…</p>
                  </div>
                )}
              </div>

              {/* Category */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-slate-600">カテゴリー *</Label>
                <div className="grid grid-cols-3 gap-1.5">
                  {CATEGORIES.map((cat) => (
                    <button key={cat.value} onClick={() => setCategory(cat.value)}
                      className={cn("p-2 rounded-lg border text-xs font-medium transition-all text-center",
                        category === cat.value ? "border-blue-400 bg-blue-50 text-blue-700" : "border-slate-200 bg-white text-slate-600 hover:border-slate-300")}>
                      <div className="text-base mb-0.5">{cat.emoji}</div>
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Objective */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-slate-600">提案目的 *</Label>
                <Textarea value={objective} onChange={(e) => setObjective(e.target.value)}
                  placeholder="例：春の棚替えで冷凍パスタのエンド確保、ギリシャヨーグルト新商品の初回採用を目指す…"
                  className="text-sm border-slate-200 resize-none h-20" />
              </div>

              {/* Strategy Mode */}
              <div className="space-y-1.5">
                <Label className="text-xs font-medium text-slate-600">戦略モード</Label>
                <div className="space-y-1.5">
                  {STRATEGIES.map((s) => (
                    <button key={s.value} onClick={() => setStrategyMode(s.value)}
                      className={cn("w-full p-2.5 rounded-lg border text-left transition-all",
                        strategyMode === s.value ? s.color : "border-slate-200 bg-white hover:bg-slate-50")}>
                      <p className="text-xs font-semibold text-slate-800">{s.label}</p>
                      <p className="text-[11px] text-slate-500 mt-0.5">{s.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* HQ Bias Notice */}
              <div className="p-2.5 rounded-lg bg-orange-50 border border-orange-200">
                <p className="text-[10px] font-semibold text-orange-700 mb-1">本部重点方針が自動反映されます</p>
                <p className="text-[10px] text-orange-600 line-clamp-2">{MOCK_STRATEGY.proposalBiasMessage}</p>
              </div>

              <Button onClick={generate} disabled={!canGenerate || loading}
                className="w-full bg-[#0f2744] hover:bg-[#1a3a5c] text-white">
                <Sparkles className="w-4 h-4 mr-2" />
                {loading ? "生成中…" : "提案を生成する"}
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right: Output */}
        <div className="col-span-3">
          {error && <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">{error}</div>}

          {loading && (
            <Card className="p-6 space-y-4">
              <Skeleton className="h-6 w-3/4" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-5/6" />
              <div className="pt-4 space-y-3">
                {[1,2,3].map(i => (
                  <div key={i} className="p-3 border rounded-lg space-y-2">
                    <Skeleton className="h-4 w-2/3" /><Skeleton className="h-3 w-full" />
                  </div>
                ))}
              </div>
            </Card>
          )}

          {proposal && !loading && (
            <div className="space-y-4">
              {/* Header Card */}
              <Card className="border-blue-200 bg-gradient-to-b from-blue-50/50 to-white">
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div>
                      <Badge className="mb-2 bg-[#0f2744] hover:bg-[#0f2744] text-xs">AI生成提案書</Badge>
                      <h2 className="text-base font-bold text-slate-900">{proposal.title}</h2>
                    </div>
                    <div className="flex gap-1.5 shrink-0">
                      <Button variant="outline" size="sm" className="text-xs h-7 gap-1" onClick={generate}>
                        <RefreshCw className="w-3 h-3" />再生成
                      </Button>
                      <Button variant="outline" size="sm" className="text-xs h-7 gap-1">
                        <Download className="w-3 h-3" />PDF出力
                      </Button>
                      <Button variant="outline" size="sm" className="text-xs h-7 gap-1">
                        <Share2 className="w-3 h-3" />上長共有
                      </Button>
                      <Button
                        size="sm"
                        className="text-xs h-7 gap-1.5 bg-[#06C755] hover:bg-[#05b34c] text-white border-0"
                        onClick={() => {
                          if (!proposal || !customer) return;
                          shareToLine(buildProposalLineText({
                            title: proposal.title,
                            customerName: `${customer.chainName} ${customer.storeName}`,
                            buyerName: customer.buyerName,
                            executiveSummary: proposal.executiveSummary,
                            products: proposal.recommendedProducts.map((rp) => ({
                              name: rp.product.name,
                              reason: rp.reason,
                              marginPercent: rp.product.marginPercent,
                            })),
                            talkTrack: proposal.talkTrack,
                            campaignTies: proposal.campaignTies,
                            nextVisitMaterials: proposal.nextVisitMaterials,
                            nextActions: proposal.nextActions,
                          }));
                        }}
                      >
                        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current" xmlns="http://www.w3.org/2000/svg">
                          <path d="M12 2C6.477 2 2 6.145 2 11.243c0 3.559 2.159 6.67 5.37 8.438.235.13.32.437.19.675l-.492.984c-.148.296.1.624.418.527 4.61-1.39 7.994-5.13 7.994-9.624C15.48 6.145 11.003 2 6.48 2H12zm0 0C17.523 2 22 6.145 22 11.243c0 5.097-4.477 9.243-10 9.243-1.424 0-2.781-.29-4.01-.815" />
                        </svg>
                        LINEで送る
                      </Button>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{proposal.executiveSummary}</p>
                </CardContent>
              </Card>

              {/* Recommended Products */}
              <Card className="border-slate-200">
                <CardHeader className="pb-2 pt-3 px-4">
                  <CardTitle className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <Package className="w-3.5 h-3.5 text-slate-500" />
                    推奨商品（{proposal.recommendedProducts.length}件）
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 space-y-3">
                  {proposal.recommendedProducts.map((rp, i) => (
                    <div key={rp.product.id} className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-white transition-colors">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-bold text-[#0f2744]">#{i + 1}</span>
                            <p className="text-sm font-semibold text-slate-800">{rp.product.name}</p>
                          </div>
                          <p className="text-xs text-slate-500 mb-1.5">{rp.product.maker} · SKU: {rp.product.sku}</p>
                          <p className="text-xs text-slate-600 leading-relaxed">{rp.reason}</p>
                        </div>
                        <div className="text-right shrink-0 space-y-1 min-w-[80px]">
                          <div className="text-sm font-bold text-green-600">{rp.product.marginPercent}% マージン</div>
                          {rp.product.isStrategic && <Badge className="text-[10px] bg-[#f97316] hover:bg-[#f97316]">本部重点</Badge>}
                          {rp.product.isNPD && <Badge className="text-[10px] bg-purple-600 hover:bg-purple-600 block">NPD</Badge>}
                          {rp.product.inPromotion && <Badge className="text-[10px] bg-amber-500 hover:bg-amber-500 block">販促中</Badge>}
                          <div className="text-xs text-slate-400">{rp.suggestedOrderQty}cs</div>
                          <div className="text-xs font-medium text-slate-600">¥{rp.estimatedRevenue.toLocaleString()}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Talk Track */}
              <Card className="border-slate-200">
                <CardHeader className="pb-2 pt-3 px-4">
                  <CardTitle className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5 text-slate-500" />
                    想定トーク
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 border-l-4 border-l-[#0f2744]">
                    <p className="text-sm text-slate-700 leading-relaxed italic">「{proposal.talkTrack}」</p>
                  </div>
                </CardContent>
              </Card>

              {/* Bottom: Campaign / Materials / Actions / Docs */}
              <div className="grid grid-cols-2 gap-4">
                <Card className="border-amber-200 bg-amber-50/50">
                  <CardHeader className="pb-2 pt-3 px-4">
                    <CardTitle className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <TrendingUp className="w-3 h-3 text-amber-500" />キャンペーン紐付け
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-3">
                    <p className="text-xs text-slate-600 leading-relaxed">{proposal.campaignTies}</p>
                  </CardContent>
                </Card>

                <Card className="border-slate-200">
                  <CardHeader className="pb-2 pt-3 px-4">
                    <CardTitle className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <BookOpen className="w-3 h-3 text-slate-500" />参照資料
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-3 space-y-1">
                    {proposal.referencedDocs.map((d) => (
                      <div key={d.id} className="flex items-center gap-1.5 text-xs text-slate-600">
                        <Tag className="w-3 h-3 text-slate-400 shrink-0" /><span className="truncate">{d.title}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {proposal.nextVisitMaterials && proposal.nextVisitMaterials.length > 0 && (
                  <Card className="border-blue-200 bg-blue-50/40">
                    <CardHeader className="pb-2 pt-3 px-4">
                      <CardTitle className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                        <Package className="w-3 h-3 text-blue-500" />次回持参物
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="px-4 pb-3 space-y-1">
                      {proposal.nextVisitMaterials.map((m, i) => (
                        <p key={i} className="text-xs text-slate-600 flex items-center gap-1.5">
                          <span className="text-blue-400 font-bold">{i + 1}.</span>{m}
                        </p>
                      ))}
                    </CardContent>
                  </Card>
                )}

                {proposal.nextActions && proposal.nextActions.length > 0 && (
                  <Card className="border-slate-200">
                    <CardHeader className="pb-2 pt-3 px-4">
                      <CardTitle className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                        <ClipboardList className="w-3 h-3 text-slate-500" />次回アクション
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="px-4 pb-3 space-y-1">
                      {proposal.nextActions.map((a, i) => (
                        <p key={i} className="text-xs text-slate-600 flex items-center gap-1.5">
                          <span className="text-slate-400 font-bold">{i + 1}.</span>{a}
                        </p>
                      ))}
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          )}

          {!proposal && !loading && !error && (
            <div className="flex flex-col items-center justify-center h-full text-center py-16">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mb-4">
                <FileText className="w-7 h-7 text-blue-400" />
              </div>
              <p className="text-slate-600 font-medium mb-1">提案書を自動生成する</p>
              <p className="text-sm text-slate-400 max-w-sm">
                顧客・カテゴリー・目的を選ぶだけで、本部重点施策を反映した根拠ある提案書を15分で生成します。
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
