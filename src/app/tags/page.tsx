import type { Metadata } from "next";
import Link from "next/link";
import { Tag } from "lucide-react";
import { getAllTags, getTagSlug } from "@/lib/posts";

export const metadata: Metadata = {
  title: "标签",
  description: "按标签浏览全部文章。",
};

export default function TagsPage() {
  const tags = getAllTags();
  const maxCount = Math.max(...tags.map((tag) => tag.count), 1);

  return (
    <>
      <section className="page-heading">
        <h1>标签</h1>
        <p>按主题浏览文章，共 {tags.length} 个标签。</p>
      </section>
      <section className="section">
        {tags.length > 0 ? (
          <div className="tag-cloud tag-cloud-weighted">
            {tags.map((tag) => {
              const level = Math.max(1, Math.ceil((tag.count / maxCount) * 5));
              return (
                <Link
                  key={tag.name}
                  href={`/tags/${getTagSlug(tag.name)}/`}
                  className={`tag-cloud-item tag-level-${level}`}
                >
                  <Tag size={14} aria-hidden="true" />
                  <span>{tag.name}</span>
                  <span className="tag-cloud-count">{tag.count}</span>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">还没有标签。</div>
        )}
      </section>
    </>
  );
}
