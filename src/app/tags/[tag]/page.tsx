import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Tag } from "lucide-react";
import PostCard from "@/components/PostCard";
import { getAllTags, getPostsByTagSlug, getTagNameBySlug } from "@/lib/posts";

interface TagPageProps {
  params: Promise<{ tag: string }>;
}

export function generateStaticParams() {
  return getAllTags().map((tag) => ({ tag: tag.slug }));
}

export async function generateMetadata({
  params,
}: TagPageProps): Promise<Metadata> {
  const { tag } = await params;
  const tagName = getTagNameBySlug(tag);
  const posts = tagName ? getPostsByTagSlug(tag) : [];

  if (!tagName) {
    return { title: "标签不存在" };
  }

  return {
    title: `标签：${tagName}`,
    description: `标签 ${tagName} 下的 ${posts.length} 篇文章。`,
  };
}

export default async function TagPage({ params }: TagPageProps) {
  const { tag } = await params;
  const tagName = getTagNameBySlug(tag);
  const posts = tagName ? getPostsByTagSlug(tag) : [];

  if (!tagName) {
    notFound();
  }

  return (
    <>
      <section className="page-heading">
        <Link href="/tags/" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          返回标签列表
        </Link>
        <h1>
          <Tag size={24} aria-hidden="true" />
          {tagName}
        </h1>
        <p>该标签下共有 {posts.length} 篇文章。</p>
      </section>
      <section className="section">
        <div className="post-list">
          {posts.map((post) => (
            <PostCard key={post.slug} post={post} />
          ))}
        </div>
      </section>
    </>
  );
}
