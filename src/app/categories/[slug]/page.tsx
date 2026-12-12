import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Folder } from "lucide-react";
import PostCard from "@/components/PostCard";
import { getAllCategories, getCategoryBySlug, getPostsByCategorySlug } from "@/lib/categories";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllCategories().map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    return { title: "分类不存在" };
  }

  return {
    title: `分类：${category.name}`,
    description: category.description,
  };
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);

  if (!category) {
    notFound();
  }

  const posts = getPostsByCategorySlug(slug);

  return (
    <>
      <section className="page-heading">
        <Link href="/categories/" className="back-link">
          <ArrowLeft size={16} aria-hidden="true" />
          返回分类列表
        </Link>
        <h1>
          <Folder size={24} aria-hidden="true" />
          {category.name}
        </h1>
        <p>{category.description} 该分类下共有 {posts.length} 篇文章。</p>
      </section>
      <section className="section">
        {posts.length > 0 ? (
          <div className="post-list">
            {posts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        ) : (
          <div className="empty-state">这个分类还没有文章，先把笔记写起来。</div>
        )}
      </section>
    </>
  );
}
