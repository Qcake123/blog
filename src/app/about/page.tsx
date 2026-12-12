import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Code2, Crosshair, FileText, ShieldCheck, Wrench } from "lucide-react";
import { withBasePath } from "@/lib/asset-path";
import { getAllCategories } from "@/lib/categories";
import { getSiteProfile } from "@/lib/profile";

export const metadata: Metadata = {
  title: "关于",
  description: "关于本站与作者。",
};

const categoryIcons = {
  "reverse-engineering": Crosshair,
  programming: Code2,
  security: ShieldCheck,
  tools: Wrench,
  reading: BookOpen,
};

export default function AboutPage() {
  const profile = getSiteProfile();
  const categories = getAllCategories();

  return (
    <>
      <section className="page-heading profile-heading">
        <img
          className="profile-avatar"
          src={withBasePath(profile.avatar)}
          alt={`${profile.nickname} 的头像`}
        />
        <div className="profile-info">
          <p className="eyebrow">About</p>
          <h1>{profile.nickname}</h1>
          <p>{profile.bio}</p>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <h2>学习方向</h2>
        </div>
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

      <section className="section">
        <div className="section-heading">
          <h2>原则</h2>
        </div>
        <div className="post-card">
          <p className="post-card-description">
            不搬运二手资料，不堆砌名词。每篇文章尽量包含可执行命令、可观察现象和下一步练习建议。
            内容以学习记录为主，追求长期可复用。
          </p>
        </div>
      </section>
    </>
  );
}
