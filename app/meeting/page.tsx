"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Mic, Sparkles, CheckCircle2, AlertCircle, Package,
  ClipboardList, Lightbulb, ChevronRight, UserCircle, TrendingUp,
} from "lucide-react";
import type { MeetingAnalysisResponse } from "@/types";
import { MOCK_CUSTOMERS, MOCK_MEETINGS } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { shareToLine, buildMeetingLineText } from "@/lib/utils/lineShare";

const priorityColor: Record<string, string> = {
  high: "bg-red-100 text-red-700 border-red-200",
  medium: "bg-amber-100 text-amber-700 border-amber-200",
  low: "bg-slate-100 text-slate-600 border-slate-200",
};
const priorityLabel: Record<string, string> = {
  high: "高",
  medium: "中",
  low: "低",
};

const sentimentConfig: Record<string, { label: string; color: string; dot: string }> = {
  positive: {
    label: "良好",
    color: "bg-green-100 text-green-700 border-green-200",
    dot: "bg-green-500",
  },
  neutral: {
    label: "普通",
    color: "bg-slate-100 text-slate-600 border-slate-200",
    dot: "bg-slate-400",
  },
  "needs-attention": {
    label: "要注意",
    color: "bg-amber-100 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
  },
};

export default function MeetingPage() {
  const [transcript, setTranscript] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<MeetingAnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleAnalyze() {
    if (!transcript.trim()) return;
    setLoading(true);
    setError(null);
    setAnalysis(null);
    try {
      const res = await fetch("/api/meetings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript, customerId: customerId || undefined }),
      });
      if (!res.ok) throw new Error();
      setAnalysis(await res.json());
    } catch {
      setError("解析に失敗しました。APIキーを確認してください。");
    } finally {
      setLoading(false);
    }
  }

  function loadSample(index: number) {
    const m = MOCK_MEETINGS[index];
    setTranscript(m.transcript);
    setCustomerId(m.customerId);
  }

  return (
    <div className="flex flex-col flex-1">
      <Header title="商談解析AI" subtitle="商談議事録をAIが自動解析。アクション・持参物・バイヤー傾向を即時抽出" />
      <div className="flex-1 p-5 flex flex-col gap-4">

        {/* Input */}
        <Card className="border-slate-200">
          <CardHeader className="pb-2 pt-4 px-5">
            <CardTitle className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <Mic className="w-4 h-4 text-slate-500" />
              商談議事録・トランスクリプト入力
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5 space-y-3">
            <div className="flex items-end gap-3">
              <div className="flex-1 space-y-1.5">
                <Label className="text-xs font-medium text-slate-600">顧客（任意）</Label>
                <Select value={customerId} onValueChange={(v) => setCustomerId(v === "_none" ? "" : (v ?? ""))}>
                  <SelectTrigger className="text-sm border-slate-200 h-8">
                    <SelectValue placeholder="顧客を選択して文脈を追加" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_none">顧客指定なし</SelectItem>
                    {MOCK_CUSTOMERS.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.chainName} {c.storeName} — {c.buyerName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2 pb-0.5">
                {MOCK_MEETINGS.map((m, i) => (
                  <Button key={m.id} variant="outline" size="sm"
                    className="text-xs h-8 whitespace-nowrap"
                    onClick={() => loadSample(i)}>
                    サンプル: {m.customerName}
                  </Button>
                ))}
              </div>
            </div>

            <Textarea
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder={"商談の議事録やトランスクリプトを貼り付けてください\n\n例：\n田中：佐藤さん、本日もお時間いただきありがとうございます。\n佐藤：こちらこそ。先日の件ですが…"}
              className="text-sm border-slate-200 resize-none h-44 font-mono text-xs leading-relaxed"
            />

            <div className="flex items-center justify-between">
              <p className="text-xs text-slate-400">
                {transcript.trim()
                  ? `${transcript.trim().split(/\s+/).length}語 / ${transcript.length}文字`
                  : "議事録を上に貼り付けてください"}
              </p>
              <Button onClick={handleAnalyze} disabled={!transcript.trim() || loading}
                className="bg-[#0f2744] hover:bg-[#1a3a5c] text-white">
                <Sparkles className="w-4 h-4 mr-1.5" />
                {loading ? "解析中…" : "AIで商談解析"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">{error}</div>
        )}

        {loading && (
          <div className="grid grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="p-4 space-y-3">
                <Skeleton className="h-4 w-1/2" />
                {[1,2,3].map(j => <Skeleton key={j} className="h-3 w-full" />)}
              </Card>
            ))}
          </div>
        )}

        {analysis && !loading && (
          <div className="space-y-4">
            {/* Top row: summary + sentiment stats */}
            <div className="grid grid-cols-5 gap-4">
              <Card className="col-span-4 border-blue-200 bg-gradient-to-br from-blue-50/50 to-white">
                <CardHeader className="pb-2 pt-4 px-5">
                  <CardTitle className="text-xs font-semibold text-slate-700 flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                    商談サマリー
                    <Button
                      size="sm"
                      className="ml-auto text-xs h-6 px-2.5 gap-1.5 bg-[#06C755] hover:bg-[#05b34c] text-white border-0"
                      onClick={() => {
                        const customer = MOCK_CUSTOMERS.find((c) => c.id === customerId);
                        shareToLine(buildMeetingLineText({
                          customerName: customer
                            ? `${customer.chainName} ${customer.storeName}`
                            : "顧客不明",
                          summary: analysis.summary,
                          sentiment: analysis.sentiment,
                          actionItems: analysis.actionItems,
                          promisedMaterials: analysis.promisedMaterials,
                          nextVisitTasks: analysis.nextVisitTasks,
                          keyInsights: analysis.keyInsights,
                          buyerTendency: analysis.buyerTendency,
                        }));
                      }}
                    >
                      <svg viewBox="0 0 24 24" className="w-3 h-3 fill-current" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 2C6.477 2 2 6.145 2 11.243c0 3.559 2.159 6.67 5.37 8.438.235.13.32.437.19.675l-.492.984c-.148.296.1.624.418.527 4.61-1.39 7.994-5.13 7.994-9.624C15.48 6.145 11.003 2 6.48 2H12z" />
                      </svg>
                      LINEで送る
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-5 pb-4">
                  <p className="text-sm text-slate-700 leading-relaxed">{analysis.summary}</p>
                  {analysis.buyerTendency && (
                    <div className="mt-3 p-2.5 rounded-lg bg-blue-50 border border-blue-100 flex items-start gap-2">
                      <UserCircle className="w-3.5 h-3.5 text-blue-500 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-[10px] font-semibold text-blue-600 mb-0.5">バイヤー傾向・スタイル</p>
                        <p className="text-xs text-slate-700">{analysis.buyerTendency}</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="border-slate-200">
                <CardContent className="p-4 flex flex-col items-center justify-center h-full text-center gap-3">
                  <div className={cn("px-3 py-1 rounded-full border text-xs font-bold flex items-center gap-1.5",
                    sentimentConfig[analysis.sentiment].color)}>
                    <span className={cn("w-2 h-2 rounded-full", sentimentConfig[analysis.sentiment].dot)} />
                    {sentimentConfig[analysis.sentiment].label}
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-[#0f2744]">{analysis.actionItems.length}</p>
                    <p className="text-[10px] text-slate-500">アクション</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-[#0f2744]">{analysis.promisedMaterials.length}</p>
                    <p className="text-[10px] text-slate-500">持参物</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-[#0f2744]">{analysis.keyInsights.length}</p>
                    <p className="text-[10px] text-slate-500">インサイト</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Main grid */}
            <div className="grid grid-cols-3 gap-4">
              {/* Action items */}
              <Card className="border-slate-200">
                <CardHeader className="pb-2 pt-4 px-4">
                  <CardTitle className="text-xs font-semibold text-slate-700 flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                    アクションアイテム
                    <Badge className="ml-auto text-[10px] px-1.5 py-0 bg-green-100 text-green-700 border-green-200 border">
                      {analysis.actionItems.length}件
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 space-y-2">
                  {analysis.actionItems.length === 0 && (
                    <p className="text-xs text-slate-400">アクションなし</p>
                  )}
                  {analysis.actionItems.map((item, i) => (
                    <div key={i} className="p-2.5 rounded-lg border border-slate-200 bg-slate-50">
                      <div className="flex items-start justify-between gap-1.5 mb-1">
                        <span className="text-[11px] font-semibold text-[#0f2744]">{item.owner}</span>
                        <Badge variant="outline" className={cn("text-[10px] px-1.5 py-0 shrink-0", priorityColor[item.priority])}>
                          優先度:{priorityLabel[item.priority]}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-700 leading-snug">{item.action}</p>
                      {item.dueDate && (
                        <p className="text-[10px] text-slate-400 mt-1">期限: {item.dueDate}</p>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Promised materials */}
              <Card className="border-slate-200">
                <CardHeader className="pb-2 pt-4 px-4">
                  <CardTitle className="text-xs font-semibold text-slate-700 flex items-center gap-2">
                    <Package className="w-3.5 h-3.5 text-amber-500" />
                    次回持参物・約束資料
                    <Badge className="ml-auto text-[10px] px-1.5 py-0 bg-amber-100 text-amber-700 border-amber-200 border">
                      {analysis.promisedMaterials.length}件
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="px-4 pb-4 space-y-2">
                  {analysis.promisedMaterials.length === 0 && (
                    <p className="text-xs text-slate-400">持参物なし</p>
                  )}
                  {analysis.promisedMaterials.map((mat, i) => (
                    <div key={i} className="flex items-start gap-2 p-2.5 rounded-lg border border-amber-100 bg-amber-50">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-500 mt-0.5 shrink-0" />
                      <p className="text-xs text-slate-700">{mat}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>

              {/* Insights + Next visit */}
              <div className="space-y-3">
                <Card className="border-slate-200">
                  <CardHeader className="pb-2 pt-4 px-4">
                    <CardTitle className="text-xs font-semibold text-slate-700 flex items-center gap-2">
                      <Lightbulb className="w-3.5 h-3.5 text-blue-500" />
                      キーインサイト
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4 space-y-2">
                    {analysis.keyInsights.map((insight, i) => (
                      <div key={i} className="flex items-start gap-1.5">
                        <TrendingUp className="w-3 h-3 text-blue-400 mt-0.5 shrink-0" />
                        <p className="text-xs text-slate-700 leading-snug">{insight}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="border-slate-200">
                  <CardHeader className="pb-2 pt-4 px-4">
                    <CardTitle className="text-xs font-semibold text-slate-700 flex items-center gap-2">
                      <ClipboardList className="w-3.5 h-3.5 text-slate-500" />
                      次回訪問準備タスク
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-4 pb-4 space-y-1.5">
                    {analysis.nextVisitTasks.map((task, i) => (
                      <div key={i} className="flex items-start gap-1.5">
                        <ChevronRight className="w-3 h-3 text-[#0f2744] mt-0.5 shrink-0" />
                        <p className="text-xs text-slate-700">{task}</p>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}

        {!analysis && !loading && !error && (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-16">
            <div className="w-16 h-16 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mb-4">
              <Mic className="w-7 h-7 text-blue-400" />
            </div>
            <p className="text-slate-600 font-medium mb-1">商談議事録を貼り付けて解析開始</p>
            <p className="text-sm text-slate-400 max-w-sm">
              AIがアクションアイテム・持参資料・バイヤー傾向・キーインサイトを自動抽出。上のサンプルボタンでデモをお試しください。
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
