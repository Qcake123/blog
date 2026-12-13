"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, Search, X } from "lucide-react";
import BrandMark from "./BrandMark";
import ThemeToggle from "./ThemeToggle";

const navItems = [
  { href: "/", label: "首页" },
  { href: "/posts/", label: "文章" },
  { href: "/categories/", label: "分类" },
  { href: "/tags/", label: "标签" },
  { href: "/archive/", label: "归档" },
  { href: "/timeline/", label: "时间线" },
  { href: "/about/", label: "关于" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="header-inner container">
        <Link href="/" className="brand" onClick={() => setMenuOpen(false)}>
          <BrandMark />
          <span className="brand-text">
            <strong>Q饼的技术小站</strong>
            <small>Q⚪'s Tech Notes</small>
          </span>
        </Link>

        <nav className={menuOpen ? "site-nav open" : "site-nav"}>
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <Link
            href="/search/"
            className="icon-button"
            aria-label="搜索"
            title="搜索"
            onClick={() => setMenuOpen(false)}
          >
            <Search size={18} />
          </Link>
          <button
            type="button"
            className="icon-button nav-toggle"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "关闭导航" : "打开导航"}
            aria-expanded={menuOpen}
            title={menuOpen ? "关闭导航" : "打开导航"}
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
