"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Search,
  FileText,
  Mic,
  Settings2,
  TrendingUp,
  Building2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/dashboard", icon: LayoutDashboard, label: "ダッシュボード" },
  { href: "/search", icon: Search, label: "ナレッジ検索" },
  { href: "/proposal", icon: FileText, label: "提案生成" },
  { href: "/meeting", icon: Mic, label: "商談分析" },
];

const adminItems = [
  { href: "/admin-strategy", icon: Settings2, label: "本部戦略設定" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex flex-col w-60 min-h-screen bg-[#0f2744] border-r border-[#1a3a5c] shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-5 h-16 border-b border-[#1a3a5c]">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#f97316]">
          <Building2 className="w-4 h-4 text-white" />
        </div>
        <div>
          <p className="text-xs font-bold text-white leading-none">日本アクセス</p>
          <p className="text-[10px] text-[#f97316] leading-none mt-0.5 font-medium">AI営業コパイロット</p>
        </div>
      </div>

      {/* Rep Info */}
      <div className="px-4 py-3 border-b border-[#1a3a5c]">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#1a3a5c] border border-[#2d5a8e] flex items-center justify-center text-blue-300 text-xs font-bold">
            田
          </div>
          <div>
            <p className="text-xs font-medium text-slate-100">田中 誠一</p>
            <p className="text-[10px] text-slate-400">関東営業3部</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-4 px-2 space-y-0.5">
        <p className="px-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
          営業メニュー
        </p>
        {navItems.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                active
                  ? "bg-[#f97316] text-white"
                  : "text-slate-400 hover:text-slate-100 hover:bg-[#1a3a5c]"
              )}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          );
        })}

        <div className="pt-3">
          <p className="px-3 text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-2">
            管理
          </p>
          {adminItems.map(({ href, icon: Icon, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  active
                    ? "bg-[#f97316] text-white"
                    : "text-slate-400 hover:text-slate-100 hover:bg-[#1a3a5c]"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* KPI Footer */}
      <div className="px-4 py-4 border-t border-[#1a3a5c]">
        <div className="flex items-center gap-2">
          <TrendingUp className="w-3.5 h-3.5 text-green-400" />
          <p className="text-xs text-slate-400">
            今月進捗：<span className="text-green-400 font-bold">87%</span>
          </p>
        </div>
        <div className="mt-2 w-full bg-[#1a3a5c] rounded-full h-1.5">
          <div className="bg-green-400 h-1.5 rounded-full" style={{ width: "87%" }} />
        </div>
        <p className="text-[10px] text-slate-500 mt-1.5">6,124万 / 7,030万円 目標</p>
      </div>
    </aside>
  );
}
