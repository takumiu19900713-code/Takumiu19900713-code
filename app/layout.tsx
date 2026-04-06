import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/layout/sidebar";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "AI営業コパイロット | 日本アクセス",
  description: "日本アクセス 営業DX推進システム",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className={`${inter.className} h-full`}>
        <div className="flex h-full min-h-screen bg-slate-50">
          <Sidebar />
          <main className="flex-1 flex flex-col min-w-0 overflow-auto">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
