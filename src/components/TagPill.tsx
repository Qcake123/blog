import Link from "next/link";
import { Tag } from "lucide-react";
import { getTagSlug } from "@/lib/posts";

interface TagPillProps {
  name: string;
  count?: number;
}

export default function TagPill({ name, count }: TagPillProps) {
  return (
    <Link
      href={`/tags/${getTagSlug(name)}/`}
      className="tag-pill"
    >
      <Tag size={13} aria-hidden="true" />
      <span>{name}</span>
      {typeof count === "number" && <span className="tag-count">{count}</span>}
    </Link>
  );
}
