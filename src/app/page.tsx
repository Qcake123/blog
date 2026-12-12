import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Code2,
  Crosshair,
  FileText,
  ShieldCheck,
  Tag,
  Wrench,
} from "lucide-react";
import PostCard from "@/components/PostCard";
import TagPill from "@/components/TagPill";
import { getAllCategories } from "@/lib/categories";
import { getAllPosts, getAllTags } from "@/lib/posts";
import { getSiteProfile } from "@/lib/profile";

const categoryIcons = {
  "reverse-engineering": Crosshair,
  programming: Code2,
  security: ShieldCheck,
  tools: Wrench,
  reading: BookOpen,
};

export default function HomePage() {
  const posts = getAllPosts();
  const tags = getAllTags();
  const categories = getAllCategories();
  const profile = getSiteProfile();

  return (
    <>
      <section className="home-intro">
        <div className="intro-copy">
          <p className="eyebrow">Q⚪'s Tech Notes</p>
          <h1>Q饼的技术小站</h1>
          <p className="intro-text">
            逆向分析是主要学习方向，也记录编程开发、安全研究、工具效率和读书笔记。
            把学过的内容沉淀成可复现、可检索的技术笔记。
          </p>
        </div>
        <div className="intro-stats">
          <div className="stat">
            <strong>{posts.length}</strong>
            <span>篇文章</span>
          </div>
          <div className="stat">
            <strong>{categories.length}</strong>
            <span>个分类</span>
          </div>
          <div className="stat">
            <strong>{tags.length}</strong>
            <span>个标签</span>
          </div>
          <div className="stat">
            <strong>{profile.nickname}</strong>
            <span>持续记录中</span>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <h2>学习方向</h2>
          <Link href="/categories/" className="text-link">
            全部分类
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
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
          <h2>最新文章</h2>
          <Link href="/posts/" className="text-link">
            全部文章
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="post-grid">
          {posts.slice(0, 6).map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <h2>
            <Tag size={18} aria-hidden="true" />
            常用标签
          </h2>
          <Link href="/tags/" className="text-link">
            全部标签
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <div className="tag-cloud">
          {tags.map((tag) => (
            <TagPill key={tag.name} name={tag.name} count={tag.count} />
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-heading">
          <h2>
            <FileText size={18} aria-hidden="true" />
            关于我
          </h2>
          <Link href="/about/" className="text-link">
            更多介绍
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <p className="intro-text">{profile.bio}</p>
      </section>
    </>
  );
}
