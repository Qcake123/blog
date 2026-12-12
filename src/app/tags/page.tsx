import type { Metadata } from "next";
import TagPill from "@/components/TagPill";
import { getAllTags } from "@/lib/posts";

export const metadata: Metadata = {
  title: "标签",
  description: "按标签浏览全部文章。",
};

export default function TagsPage() {
  const tags = getAllTags();

  return (
    <>
      <section className="page-heading">
        <h1>标签</h1>
        <p>按主题浏览文章，共 {tags.length} 个标签。</p>
      </section>
      <section className="section">
        {tags.length > 0 ? (
          <div className="tag-cloud">
            {tags.map((tag) => (
              <TagPill key={tag.name} name={tag.name} count={tag.count} />
            ))}
          </div>
        ) : (
          <div className="empty-state">还没有标签。</div>
        )}
      </section>
    </>
  );
}
