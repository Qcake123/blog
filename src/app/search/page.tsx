import type { Metadata } from "next";
import SearchClient from "@/components/SearchClient";
import { getAllPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "搜索",
  description: "搜索本站文章。",
};

export default function SearchPage() {
  const posts = getAllPosts();

  return (
    <>
      <section className="page-heading">
        <h1>搜索</h1>
        <p>搜索标题、分类、标签和正文内容。</p>
      </section>
      <section className="section">
        <SearchClient posts={posts} />
      </section>
    </>
  );
}
