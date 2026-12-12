import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import matter from "gray-matter";

const postsDirectory = path.join(process.cwd(), "content", "posts");

const knownTagSlugs: Record<string, string> = {
  调试器: "debugger",
  "环境搭建": "environment",
  基础: "basics",
  入门: "getting-started",
  方法: "methodology",
  复盘: "review",
  "文件格式": "file-format",
  "静态分析": "static-analysis",
  PE: "pe",
  Ghidra: "ghidra",
  Writeup: "writeup",
  x64dbg: "x64dbg",
};

export interface Post {
  slug: string;
  title: string;
  description: string;
  date: string;
  updated?: string;
  category: string;
  badge: string;
  tags: string[];
  content: string;
  readingMinutes: number;
}

export interface TagInfo {
  name: string;
  slug: string;
  count: number;
}

function estimateReadingMinutes(content: string): number {
  const characters = content.replace(/\s/g, "").length;
  return Math.max(1, Math.ceil(characters / 450));
}

function toDateString(value: unknown): string {
  if (value instanceof Date) {
    return value.toISOString().slice(0, 10);
  }
  return typeof value === "string" ? value : String(value ?? "");
}

export function getPostBySlug(slug: string): Post | null {
  const fullPath = path.join(postsDirectory, `${slug}.md`);
  if (!fs.existsSync(fullPath)) {
    return null;
  }

  const fileContents = fs.readFileSync(fullPath, "utf8");
  const { data, content } = matter(fileContents);

  return {
    slug,
    title: data.title ?? slug,
    description: data.description ?? "",
    date: toDateString(data.date),
    updated: data.updated ? toDateString(data.updated) : undefined,
    category: typeof data.category === "string" ? data.category : "未分类",
    badge: typeof data.badge === "string" ? data.badge : "",
    tags: Array.isArray(data.tags) ? data.tags.map(String) : [],
    content,
    readingMinutes: estimateReadingMinutes(content),
  };
}

export function getAllPosts(): Post[] {
  if (!fs.existsSync(postsDirectory)) {
    return [];
  }

  return fs
    .readdirSync(postsDirectory)
    .filter((file) => file.endsWith(".md"))
    .map((file) => getPostBySlug(file.replace(/\.md$/, "")))
    .filter((post): post is Post => post !== null && !post.date.startsWith("draft"))
    .sort((a, b) => {
      if (a.date === b.date) {
        return a.slug.localeCompare(b.slug);
      }
      return a.date < b.date ? 1 : -1;
    });
}

export function getPostsByTag(tag: string): Post[] {
  return getAllPosts().filter((post) => post.tags.includes(tag));
}

export function getTagSlug(tag: string): string {
  const known = knownTagSlugs[tag];
  if (known) {
    return known;
  }

  const ascii = tag
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();

  if (ascii) {
    return ascii;
  }

  return `tag-${createHash("sha256").update(tag).digest("hex").slice(0, 8)}`;
}

export function getTagNameBySlug(slug: string): string | null {
  return getAllTags().find((tag) => tag.slug === slug)?.name ?? null;
}

export function getPostsByTagSlug(slug: string): Post[] {
  const tag = getTagNameBySlug(slug);
  return tag ? getPostsByTag(tag) : [];
}

export function getAllTags(): TagInfo[] {
  const counts = new Map<string, number>();

  for (const post of getAllPosts()) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return Array.from(counts.entries())
    .map(([name, count]) => ({ name, slug: getTagSlug(name), count }))
    .sort((a, b) => {
      if (a.count !== b.count) {
        return b.count - a.count;
      }
      return a.name.localeCompare(b.name);
    });
}
