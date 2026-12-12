import type { Metadata } from "next";
import "highlight.js/styles/github-dark.css";
import "./globals.css";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: {
    default: "逆向笔记",
    template: "%s | 逆向笔记",
  },
  description: "逆向与软件安全学习记录，包含调试器、静态分析、PE 结构与实战笔记。",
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
            <span>逆向笔记 · 逆向与软件安全学习记录</span>
            <span>Built with Next.js</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
