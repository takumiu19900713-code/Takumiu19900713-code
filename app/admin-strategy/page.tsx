"use client";

import { useState } from "react";
import { Header } from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import {
  Settings, Target, TrendingUp, Package, Building2, Megaphone,
  CheckCircle2, Save, RotateCcw, AlertCircle, Star,
} from "lucide-react";
import { MOCK_PRODUCTS, MOCK_STRATEGY } from "@/lib/mock-data";
import type { StrategySettings } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const categoryLabels: Record<string, string> = {
  dairy: "乳製品",
  frozen: "冷凍食品",
  seasonings: "調味料",
  beverages: "飲料",
  snacks: "菓子・スナック",
  daily: "日配品",
  processed: "加工食品",
};

const biasModeLabels: Record<string, string> = {
  aggressive: "攻め（積極拡販）",
  balanced: "バランス",
  relationship: "守り（関係維持）",
};

const biasModeColor: Record<string, string> = {
  aggressive: "bg-orange-100 text-orange-700 border-orange-200",
  balanced: "bg-blue-100 text-blue-700 border-blue-200",
  relationship: "bg-green-100 text-green-700 border-green-200",
};

function KpiBar({ current, target }: { current: number; target: number }) {
  const pct = Math.min(Math.round((current / target) * 100), 100);
  const color = pct >= 90 ? "#22c55e" : pct >= 70 ? "#f97316" : "#ef4444";
  return (
    <div className="space-y-1">
      <div className="flex justify-between items-end">
        <span className="text-xl font-bold text-[#0f2744]">{current.toLocaleString()}万円</span>
        <span className="text-xs text-slate-400">目標 {target.toLocaleString()}万円</span>
      </div>
      <div className="w-full bg-slate-100 rounded-full h-2.5">
        <div className="h-2.5 rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: color }} />
      </div>
      <p className="text-xs text-slate-500 text-right">{pct}% 達成</p>
    </div>
  );
}

export default function AdminStrategyPage() {
  const [strategy, setStrategy] = useState<StrategySettings>({ ...MOCK_STRATEGY });
  const [saved, setSaved] = useState(false);
  const [newManufacturer, setNewManufacturer] = useState("");

  const kpi = strategy.monthlyKpi;

  const kpiChartData = [
    { name: "提案採用率", value: kpi.proposalAdoptedCount, total: kpi.proposalCreatedCount, label: `${kpi.proposalAdoptedCount}/${kpi.proposalCreatedCount}件` },
    { name: "本部施策反映率", value: kpi.hqStrategyReflectionRate, total: 100, label: `${kpi.hqStrategyReflectionRate}%` },
    { name: "売上達成率", value: Math.round((kpi.currentRevenue / kpi.targetRevenue) * 100), total: 100, label: `${Math.round((kpi.currentRevenue / kpi.targetRevenue) * 100)}%` },
  ];

  function toggleProduct(id: string) {
    setStrategy((s) => ({
      ...s,
      promotedProductIds: s.promotedProductIds.includes(id)
        ? s.promotedProductIds.filter((x) => x !== id)
        : [...s.promotedProductIds, id],
    }));
    setSaved(false);
  }

  function toggleCategory(cat: string) {
    setStrategy((s) => ({
      ...s,
      focusCategories: s.focusCategories.includes(cat)
        ? s.focusCategories.filter((x) => x !== cat)
        : [...s.focusCategories, cat],
    }));
    setSaved(false);
  }

  function addManufacturer() {
    const v = newManufacturer.trim();
    if (!v || strategy.focusManufacturers.includes(v)) return;
    setStrategy((s) => ({ ...s, focusManufacturers: [...s.focusManufacturers, v] }));
    setNewManufacturer("");
    setSaved(false);
  }

  function removeManufacturer(m: string) {
    setStrategy((s) => ({ ...s, focusManufacturers: s.focusManufacturers.filter((x) => x !== m) }));
    setSaved(false);
  }

  function handleSave() {
    // In production: PUT /api/admin/strategy
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  function handleReset() {
    setStrategy({ ...MOCK_STRATEGY });
    setSaved(false);
  }

  return (
    <div className="flex flex-col flex-1">
      <Header
        title="本部戦略設定"
        subtitle="重点商品・強化メーカー・提案バイアスを設定。全営業担当の提案書に自動反映されます"
      />
      <div className="flex-1 p-5 flex flex-col gap-4">

        {/* Top: KPI cards */}
        <div className="grid grid-cols-4 gap-4">
          <Card className="border-slate-200">
            <CardContent className="p-4">
              <p className="text-xs text-slate-500 mb-2 flex items-center gap-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-[#0f2744]" />今月売上進捗
              </p>
              <KpiBar current={kpi.currentRevenue} target={kpi.targetRevenue} />
            </CardContent>
          </Card>
          <Card className="border-slate-200">
            <CardContent className="p-4 flex flex-col justify-center gap-1 h-full">
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5 text-blue-500" />提案採用率
              </p>
              <p className="text-2xl font-bold text-[#0f2744]">
                {Math.round((kpi.proposalAdoptedCount / kpi.proposalCreatedCount) * 100)}%
              </p>
              <p className="text-xs text-slate-400">{kpi.proposalAdoptedCount}/{kpi.proposalCreatedCount}件採用</p>
            </CardContent>
          </Card>
          <Card className="border-slate-200">
            <CardContent className="p-4 flex flex-col justify-center gap-1 h-full">
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <Megaphone className="w-3.5 h-3.5 text-orange-500" />本部施策反映率
              </p>
              <p className="text-2xl font-bold text-[#0f2744]">{kpi.hqStrategyReflectionRate}%</p>
              <p className="text-xs text-slate-400">目標: 85%以上</p>
            </CardContent>
          </Card>
          <Card className="border-slate-200">
            <CardContent className="p-4 flex flex-col justify-center gap-1 h-full">
              <p className="text-xs text-slate-500 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 text-red-500" />未対応タスク
              </p>
              <p className="text-2xl font-bold text-[#0f2744]">{kpi.pendingTaskCount}件</p>
              <p className="text-xs text-slate-400">全営業担当合計</p>
            </CardContent>
          </Card>
        </div>

        {/* KPI chart + proposal bias side by side */}
        <div className="grid grid-cols-5 gap-4">
          {/* Recharts bar */}
          <Card className="col-span-2 border-slate-200">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-xs font-semibold text-slate-700 flex items-center gap-2">
                <BarChart className="w-3.5 h-3.5 text-slate-400" />
                今月KPIサマリー
              </CardTitle>
            </CardHeader>
            <CardContent className="px-5 pb-5">
              <ResponsiveContainer width="100%" height={140}>
                <BarChart data={kpiChartData} barSize={32}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#64748b" }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} unit="%" />
                  <Tooltip
                    contentStyle={{ fontSize: 11, borderRadius: 6, border: "1px solid #e2e8f0" }}
                    formatter={(v, _n, props) => [props.payload.label, ""]}
                    labelStyle={{ fontWeight: 600, color: "#1e293b" }}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {kpiChartData.map((entry, i) => (
                      <Cell key={i} fill={entry.value >= 85 ? "#22c55e" : entry.value >= 70 ? "#f97316" : "#ef4444"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Proposal bias message */}
          <Card className="col-span-3 border-orange-200 bg-orange-50/30">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-xs font-semibold text-slate-700 flex items-center gap-2">
                <Megaphone className="w-3.5 h-3.5 text-orange-500" />
                提案バイアスメッセージ
                <Badge variant="outline" className={cn("ml-auto text-[10px] px-1.5 py-0", biasModeColor[strategy.proposalBiasMode])}>
                  {biasModeLabels[strategy.proposalBiasMode]}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="px-5 pb-5 space-y-3">
              <div className="space-y-1.5">
                <Label className="text-xs text-slate-600">バイアスモード</Label>
                <Select
                  value={strategy.proposalBiasMode}
                  onValueChange={(v) => {
                    setStrategy((s) => ({ ...s, proposalBiasMode: v as StrategySettings["proposalBiasMode"] }));
                    setSaved(false);
                  }}
                >
                  <SelectTrigger className="h-8 text-xs border-slate-200">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(biasModeLabels).map(([v, l]) => (
                      <SelectItem key={v} value={v}>{l}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-slate-600">本部方針メッセージ（提案書に自動挿入）</Label>
                <Textarea
                  value={strategy.proposalBiasMessage}
                  onChange={(e) => {
                    setStrategy((s) => ({ ...s, proposalBiasMessage: e.target.value }));
                    setSaved(false);
                  }}
                  className="text-xs border-slate-200 resize-none h-20"
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Products + Manufacturers + Categories */}
        <div className="grid grid-cols-3 gap-4">
          {/* Promoted products */}
          <Card className="border-slate-200 col-span-2">
            <CardHeader className="pb-2 pt-4 px-5">
              <CardTitle className="text-xs font-semibold text-slate-700 flex items-center gap-2">
                <Star className="w-3.5 h-3.5 text-amber-500" />
                今月の重点商品
                <Badge className="ml-auto text-[10px] px-1.5 py-0 bg-amber-100 text-amber-700 border border-amber-200">
                  {strategy.promotedProductIds.length}件選択中
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="px-5 pb-5">
              <div className="grid grid-cols-2 gap-2">
                {MOCK_PRODUCTS.map((p) => {
                  const selected = strategy.promotedProductIds.includes(p.id);
                  return (
                    <button
                      key={p.id}
                      onClick={() => toggleProduct(p.id)}
                      className={cn(
                        "flex items-start gap-2 p-2.5 rounded-lg border text-left transition-colors",
                        selected
                          ? "border-[#0f2744] bg-[#0f2744]/5"
                          : "border-slate-200 hover:border-slate-300 bg-white"
                      )}
                    >
                      <div className={cn("w-4 h-4 rounded border-2 mt-0.5 shrink-0 flex items-center justify-center",
                        selected ? "border-[#0f2744] bg-[#0f2744]" : "border-slate-300")}>
                        {selected && <CheckCircle2 className="w-3 h-3 text-white" />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium text-slate-800 leading-snug truncate">{p.name}</p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-[10px] text-slate-400">{p.maker.replace("株式会社 ", "")}</span>
                          <span className="text-[10px] text-slate-300">·</span>
                          <span className="text-[10px] text-slate-400">M{p.marginPercent}%</span>
                          {p.isNPD && <Badge className="text-[9px] px-1 py-0 bg-green-100 text-green-700 border border-green-200">NPD</Badge>}
                          {p.isStrategic && !p.isNPD && <Badge className="text-[9px] px-1 py-0 bg-blue-100 text-blue-700 border border-blue-200">重点</Badge>}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <div className="space-y-4">
            {/* Focus manufacturers */}
            <Card className="border-slate-200">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-xs font-semibold text-slate-700 flex items-center gap-2">
                  <Building2 className="w-3.5 h-3.5 text-blue-500" />
                  強化メーカー
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 space-y-2">
                {strategy.focusManufacturers.map((m) => (
                  <div key={m} className="flex items-center gap-2 p-2 rounded-md border border-slate-200 bg-slate-50">
                    <p className="text-xs text-slate-700 flex-1">{m}</p>
                    <button onClick={() => removeManufacturer(m)}
                      className="text-slate-300 hover:text-red-400 text-xs font-bold">✕</button>
                  </div>
                ))}
                <div className="flex gap-1.5 mt-1">
                  <Input
                    value={newManufacturer}
                    onChange={(e) => setNewManufacturer(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addManufacturer(); } }}
                    placeholder="メーカー名を追加…"
                    className="h-7 text-xs border-slate-200"
                  />
                  <Button size="sm" variant="outline" onClick={addManufacturer} className="h-7 text-xs px-2">追加</Button>
                </div>
              </CardContent>
            </Card>

            {/* Focus categories */}
            <Card className="border-slate-200">
              <CardHeader className="pb-2 pt-4 px-4">
                <CardTitle className="text-xs font-semibold text-slate-700 flex items-center gap-2">
                  <Package className="w-3.5 h-3.5 text-purple-500" />
                  強化カテゴリー
                </CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4">
                <div className="flex flex-wrap gap-1.5">
                  {Object.entries(categoryLabels).map(([k, v]) => {
                    const active = strategy.focusCategories.includes(k);
                    return (
                      <button key={k} onClick={() => toggleCategory(k)}
                        className={cn(
                          "text-xs px-2.5 py-1 rounded-full border transition-colors",
                          active
                            ? "border-[#0f2744] bg-[#0f2744] text-white"
                            : "border-slate-200 text-slate-600 hover:border-slate-300"
                        )}>
                        {v}
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Save / Reset */}
        <div className="flex items-center justify-between pt-1">
          <p className="text-xs text-slate-400 flex items-center gap-1.5">
            <Settings className="w-3.5 h-3.5" />
            変更は保存後、全営業担当の提案書に即時反映されます
          </p>
          <div className="flex items-center gap-3">
            {saved && (
              <span className="text-xs text-green-600 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" />保存しました
              </span>
            )}
            <Button variant="outline" size="sm" onClick={handleReset} className="text-xs h-8">
              <RotateCcw className="w-3.5 h-3.5 mr-1.5" />リセット
            </Button>
            <Button size="sm" onClick={handleSave} className="text-xs h-8 bg-[#0f2744] hover:bg-[#1a3a5c] text-white">
              <Save className="w-3.5 h-3.5 mr-1.5" />本部方針を保存
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
