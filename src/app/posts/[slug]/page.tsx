import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock, Folder } from "lucide-react";
import PostContent from "@/components/PostContent";
import TagPill from "@/components/TagPill";
import { getCategorySlug } from "@/lib/categories";
import { getAllPosts, getPostBySlug } from "@/lib/posts";

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    return { title: "文章不存在" };
  }

  return {
    title: post.title,
    description: post.description,
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  return (
    <div className="post-page">
      <Link href="/posts/" className="back-link">
        <ArrowLeft size={16} aria-hidden="true" />
        返回文章列表
      </Link>
      <header className="post-header">
        <h1>{post.title}</h1>
        {post.badge && <span className="post-badge">{post.badge}</span>}
        <div className="post-meta">
          <span className="meta-item">
            <CalendarDays size={15} aria-hidden="true" />
            <time dateTime={post.date}>{post.date}</time>
          </span>
          <span className="meta-item">
            <Clock size={15} aria-hidden="true" />
            <span>{post.readingMinutes} 分钟阅读</span>
          </span>
          <Link
            href={`/categories/${getCategorySlug(post.category)}/`}
            className="meta-item category-link"
          >
            <Folder size={15} aria-hidden="true" />
            <span>{post.category}</span>
          </Link>
        </div>
        <div className="tag-row">
          {post.tags.map((tag) => (
            <TagPill key={tag} name={tag} />
          ))}
        </div>
      </header>
      <PostContent content={post.content} />
    </div>
  );
}
