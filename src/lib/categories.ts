import { createHash } from "node:crypto";
import { getAllPosts } from "./posts";

export interface CategoryInfo {
  name: string;
  slug: string;
  description: string;
  count: number;
}

const categoryDefinitions = [
  {
    name: "逆向分析",
    slug: "reverse-engineering",
    description: "调试器、静态分析、PE/ELF、CrackMe 与 Writeup。",
  },
  {
    name: "编程开发",
    slug: "programming",
    description: "语言、项目实践、代码组织与工程方法。",
  },
  {
    name: "安全研究",
    slug: "security",
    description: "漏洞、协议、系统安全与攻防思考。",
  },
  {
    name: "工具效率",
    slug: "tools",
    description: "软件、脚本、自动化与工作流整理。",
  },
  {
    name: "读书笔记",
    slug: "reading",
    description: "书摘、课程记录与知识沉淀。",
  },
];

export function getCategorySlug(name: string): string {
  const definition = categoryDefinitions.find((item) => item.name === name);
  if (definition) {
    return definition.slug;
  }

  const ascii = name
    .normalize("NFKD")
    .replace(/[^a-zA-Z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();

  if (ascii) {
    return ascii;
  }

  return `category-${createHash("sha256").update(name).digest("hex").slice(0, 8)}`;
}

export function getCategoryBySlug(slug: string): Omit<CategoryInfo, "count"> | null {
  const definition = categoryDefinitions.find((item) => item.slug === slug);
  if (!definition) {
    return null;
  }
  return {
    name: definition.name,
    slug: definition.slug,
    description: definition.description,
  };
}

export function getPostsByCategorySlug(slug: string) {
  const category = getCategoryBySlug(slug);
  if (!category) {
    return [];
  }
  return getAllPosts().filter((post) => post.category === category.name);
}

export function getAllCategories(): CategoryInfo[] {
  const posts = getAllPosts();

  return categoryDefinitions.map((definition) => ({
    ...definition,
    count: posts.filter((post) => post.category === definition.name).length,
  }));
}
