"use client";

import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer, ReferenceLine,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, Database } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

// Mock 日経POS風データ（2025年10月〜2026年3月 月次売上指数 2024年=100ベース）
const MONTHLY_TREND = [
  { month: "10月", 乳製品: 108, 機能性ヨーグルト: 119, 冷凍食品: 104, ギリシャヨーグルト: 142 },
  { month: "11月", 乳製品: 110, 機能性ヨーグルト: 122, 冷凍食品: 107, ギリシャヨーグルト: 151 },
  { month: "12月", 乳製品: 115, 機能性ヨーグルト: 128, 冷凍食品: 118, ギリシャヨーグルト: 158 },
  { month: "1月",  乳製品: 112, 機能性ヨーグルト: 131, 冷凍食品: 113, ギリシャヨーグルト: 163 },
  { month: "2月",  乳製品: 109, 機能性ヨーグルト: 127, 冷凍食品: 110, ギリシャヨーグルト: 170 },
  { month: "3月",  乳製品: 118, 機能性ヨーグルト: 135, 冷凍食品: 122, ギリシャヨーグルト: 181 },
];

// 週次SKU別POSインデックス（直近6週）
const WEEKLY_SKU = [
  { week: "W10", R1: 112, スパ王: 108, ギリシャYG: 145 },
  { week: "W11", R1: 115, スパ王: 113, ギリシャYG: 152 },
  { week: "W12", R1: 118, スパ王: 119, ギリシャYG: 161 },
  { week: "W13", R1: 122, スパ王: 121, ギリシャYG: 172 },
  { week: "W14", R1: 119, スパ王: 124, ギリシャYG: 178 },
  { week: "W15", R1: 125, スパ王: 128, ギリシャYG: 186 },
];

const VIEWS = ["月次カテゴリー", "週次SKU"] as const;

type View = (typeof VIEWS)[number];

const COLORS = {
  乳製品: "#0f2744",
  機能性ヨーグルト: "#3b82f6",
  冷凍食品: "#06b6d4",
  ギリシャヨーグルト: "#f97316",
  R1: "#0f2744",
  スパ王: "#06b6d4",
  ギリシャYG: "#f97316",
};

const CustomTooltip = ({ active, payload, label }: {
  active?: boolean;
  payload?: { color: string; name: string; value: number }[];
  label?: string;
}) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-slate-200 rounded-lg shadow-lg p-2.5 text-xs">
      <p className="font-semibold text-slate-700 mb-1.5">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2 mb-0.5">
          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
          <span className="text-slate-600">{p.name}：</span>
          <span className="font-bold text-slate-800">{p.value}</span>
          <span className="text-slate-400">（2024年=100）</span>
        </div>
      ))}
    </div>
  );
};

export function MarketTrendChart() {
  const [view, setView] = useState<View>("月次カテゴリー");

  return (
    <Card className="border-slate-200">
      <CardHeader className="pb-2 pt-3 px-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-blue-500" />
            市場トレンド
            <Badge className="text-[9px] px-1.5 py-0 bg-slate-100 text-slate-500 border border-slate-200 font-normal flex items-center gap-1">
              <Database className="w-2.5 h-2.5" />
              日経POSデータ（モック）
            </Badge>
          </CardTitle>
          <div className="flex gap-1">
            {VIEWS.map((v) => (
              <button key={v} onClick={() => setView(v)}
                className={cn(
                  "text-[10px] px-2 py-0.5 rounded border transition-colors",
                  view === v
                    ? "bg-[#0f2744] text-white border-[#0f2744]"
                    : "bg-white text-slate-500 border-slate-200 hover:border-slate-300"
                )}>
                {v}
              </button>
            ))}
          </div>
        </div>
      </CardHeader>
      <CardContent className="px-4 pb-3">
        <ResponsiveContainer width="100%" height={160}>
          {view === "月次カテゴリー" ? (
            <LineChart data={MONTHLY_TREND} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis domain={[95, 200]} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <ReferenceLine y={100} stroke="#e2e8f0" strokeDasharray="4 4" label={{ value: "前年", fontSize: 9, fill: "#94a3b8", position: "right" }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: 10, paddingTop: 4 }} />
              {(["乳製品", "機能性ヨーグルト", "冷凍食品", "ギリシャヨーグルト"] as const).map((key) => (
                <Line key={key} type="monotone" dataKey={key} stroke={COLORS[key]}
                  strokeWidth={key === "ギリシャヨーグルト" ? 2.5 : 1.5}
                  dot={{ r: 2.5, fill: COLORS[key] }} activeDot={{ r: 4 }} />
              ))}
            </LineChart>
          ) : (
            <BarChart data={WEEKLY_SKU} barSize={14} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
              <XAxis dataKey="week" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis domain={[95, 200]} tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <ReferenceLine y={100} stroke="#e2e8f0" strokeDasharray="4 4" label={{ value: "前年", fontSize: 9, fill: "#94a3b8", position: "right" }} />
              <Tooltip content={<CustomTooltip />} />
              <Legend iconType="circle" iconSize={7} wrapperStyle={{ fontSize: 10, paddingTop: 4 }} />
              {(["R1", "スパ王", "ギリシャYG"] as const).map((key) => (
                <Bar key={key} dataKey={key} fill={COLORS[key]} radius={[3, 3, 0, 0]} />
              ))}
            </BarChart>
          )}
        </ResponsiveContainer>

        {/* Stat pills */}
        <div className="flex gap-2 mt-2.5 flex-wrap">
          {[
            { label: "ギリシャヨーグルト", value: "+86%", color: "bg-orange-50 text-orange-700 border-orange-200" },
            { label: "機能性ヨーグルト", value: "+35%", color: "bg-blue-50 text-blue-700 border-blue-200" },
            { label: "冷凍食品（3月）", value: "+22%", color: "bg-cyan-50 text-cyan-700 border-cyan-200" },
            { label: "乳製品（3月）", value: "+18%", color: "bg-slate-50 text-slate-600 border-slate-200" },
          ].map((s) => (
            <span key={s.label} className={cn("text-[10px] px-2 py-0.5 rounded-full border font-medium", s.color)}>
              {s.label} {s.value}
            </span>
          ))}
          <span className="text-[10px] text-slate-400 ml-auto self-center">前年同月比 2026年3月時点</span>
        </div>
      </CardContent>
    </Card>
  );
}
