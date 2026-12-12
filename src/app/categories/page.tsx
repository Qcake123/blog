import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Code2, Crosshair, FileText, ShieldCheck, Wrench } from "lucide-react";
import { getAllCategories } from "@/lib/categories";

export const metadata: Metadata = {
  title: "分类",
  description: "按主题浏览全部文章。",
};

const categoryIcons = {
  "reverse-engineering": Crosshair,
  programming: Code2,
  security: ShieldCheck,
  tools: Wrench,
  reading: BookOpen,
};

export default function CategoriesPage() {
  const categories = getAllCategories();

  return (
    <>
      <section className="page-heading">
        <h1>分类</h1>
        <p>按学习方向浏览文章，共 {categories.length} 个分类。</p>
      </section>
      <section className="section">
        <div className="category-grid">
          {categories.map((category) => {
            const Icon =
              categoryIcons[category.slug as keyof typeof categoryIcons] ??
              FileText;
            return (
              <Link
                key={category.slug}
                href={`/categories/${category.slug}/`}
                className="category-card"
              >
                <Icon size={22} color="var(--accent)" aria-hidden="true" />
                <span className="category-card-title">{category.name}</span>
                <span className="category-card-count">{category.count} 篇</span>
                <span className="category-card-description">
                  {category.description}
                </span>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
