import Link from "next/link";
import { ArrowRight, CalendarDays, Clock, Folder } from "lucide-react";
import { getCategorySlug } from "@/lib/categories";
import type { Post } from "@/lib/posts";
import TagPill from "./TagPill";

interface PostCardProps {
  post: Post;
}

export default function PostCard({ post }: PostCardProps) {
  return (
    <Link href={`/posts/${post.slug}/`} className="post-card">
      <div className="post-meta">
        <span className="meta-item">
          <CalendarDays size={14} aria-hidden="true" />
          <time dateTime={post.date}>{post.date}</time>
        </span>
        <span className="meta-item">
          <Clock size={14} aria-hidden="true" />
          <span>{post.readingMinutes} 分钟阅读</span>
        </span>
        <Link
          href={`/categories/${getCategorySlug(post.category)}/`}
          className="meta-item category-link"
        >
          <Folder size={14} aria-hidden="true" />
          <span>{post.category}</span>
        </Link>
      </div>
      {post.badge && <span className="post-badge">{post.badge}</span>}
      <h2 className="post-card-title">{post.title}</h2>
      <p className="post-card-description">{post.description}</p>
      <div className="post-card-footer">
        <div className="tag-row">
          {post.tags.slice(0, 3).map((tag) => (
            <TagPill key={tag} name={tag} />
          ))}
        </div>
        <span className="post-card-link">
          阅读
          <ArrowRight size={15} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}
