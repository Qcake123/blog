import type { Metadata } from "next";
import "highlight.js/styles/github-dark.css";
import "./globals.css";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: {
    default: "Q饼的技术小站",
    template: "%s | Q饼的技术小站",
  },
  description: "记录逆向分析、编程开发、安全研究、工具效率和读书笔记。",
};

const themeScript = `(function(){try{var t=localStorage.getItem('theme');var d=t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches);if(d)document.documentElement.classList.add('dark')}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Header />
        <main className="site-main container">{children}</main>
        <footer className="site-footer">
          <div className="footer-inner container">
            <span>Q饼的技术小站 · 技术、安全与工具实践记录</span>
            <span>Built with Next.js</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
