import type { Metadata } from "next";

import "@/app/globals.css";

export const metadata: Metadata = {
  title: "男生关系信誉分",
  description: "女生给出背书，男生确认后计入关系信誉摘要。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
