import Link from "next/link";
import { ArrowRight, FileText, Tag } from "lucide-react";
import PostCard from "@/components/PostCard";
import TagPill from "@/components/TagPill";
import { getAllPosts, getAllTags } from "@/lib/posts";

export default function HomePage() {
  const posts = getAllPosts().slice(0, 6);
  const tags = getAllTags();
  const postCount = getAllPosts().length;
  const tagCount = tags.length;

  return (
    <>
      <section className="home-intro">
        <div className="intro-copy">
          <p className="eyebrow">Reverse Engineering Notes</p>
          <h1>逆向笔记</h1>
          <p className="intro-text">
            记录从零开始学习逆向工程的过程，覆盖调试器使用、静态分析、PE
            结构、软件保护与实战 Writeup。持续积累，慢慢变强。
          </p>
        </div>
        <div className="intro-stats">
          <div className="stat">
            <strong>{postCount}</strong>
            <span>篇文章</span>
          </div>
          <div className="stat">
            <strong>{tagCount}</strong>
            <span>个标签</span>
          </div>
          <div className="stat">
            <strong>1</strong>
            <span>个练习者</span>
          </div>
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
          {posts.map((post) => (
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
            关于本站
          </h2>
          <Link href="/about/" className="text-link">
            更多介绍
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <p className="intro-text">
          这里没有搬运，只有亲自动手跑过的工具、读过的结构和踩过的坑。文章会尽量给出可复现的操作步骤。
        </p>
      </section>
    </>
  );
}
