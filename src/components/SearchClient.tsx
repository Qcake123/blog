"use client";

import Link from "next/link";
import { Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { Post } from "@/lib/posts";

interface SearchClientProps {
  posts: Post[];
}

export default function SearchClient({ posts }: SearchClientProps) {
  const [query, setQuery] = useState("");
  const normalized = query.trim().toLowerCase();

  const results = useMemo(() => {
    if (!normalized) {
      return [];
    }

    return posts
      .filter((post) => {
        const haystack = [
          post.title,
          post.description,
          post.category,
          post.tags.join(" "),
          post.content,
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(normalized);
      })
      .slice(0, 20);
  }, [normalized, posts]);

  return (
    <div className="search-view">
      <label className="search-box">
        <Search size={18} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="搜索标题、分类、标签或正文"
          aria-label="搜索文章"
        />
      </label>

      {normalized ? (
        <p className="search-result-count">
          找到 {results.length} 篇相关文章
        </p>
      ) : (
        <p className="search-hint">输入关键词开始搜索。</p>
      )}

      {results.length > 0 ? (
        <div className="search-results">
          {results.map((post) => (
            <Link
              key={post.slug}
              href={`/posts/${post.slug}/`}
              className="search-result"
            >
              <div>
                <h2>{post.title}</h2>
                {post.badge && <span className="post-badge">{post.badge}</span>}
                <p>{post.description}</p>
              </div>
              <span>{post.date}</span>
            </Link>
          ))}
        </div>
      ) : normalized ? (
        <div className="empty-state">没有找到匹配的文章，换个关键词试试。</div>
      ) : null}
    </div>
  );
}
