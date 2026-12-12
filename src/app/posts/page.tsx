import type { Metadata } from "next";
import PostCard from "@/components/PostCard";
import { getAllPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "全部文章",
  description: "逆向与软件安全学习记录的全部文章。",
};

export default function PostsPage() {
  const posts = getAllPosts();

  return (
    <>
      <section className="page-heading">
        <h1>全部文章</h1>
        <p>按发布时间倒序排列，共 {posts.length} 篇。</p>
      </section>
      <section className="section">
        {posts.length > 0 ? (
          <div className="post-list">
            {posts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        ) : (
          <div className="empty-state">还没有文章，先在 content/posts 添加 Markdown 文件。</div>
        )}
      </section>
    </>
  );
}
