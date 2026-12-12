import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { getAllPosts } from "./posts";

export interface CategoryInfo {
  name: string;
  slug: string;
  description: string;
  count: number;
}

const categoriesFile = path.join(process.cwd(), "content", "categories.json");

interface CategoryDefinition {
  name: string;
  slug: string;
  description: string;
}

function readCategoryDefinitions(): CategoryDefinition[] {
  try {
    const raw = fs.readFileSync(categoriesFile, "utf8");
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.flatMap((item) => {
      if (
        typeof item === "object" &&
        item !== null &&
        "name" in item &&
        "slug" in item &&
        "description" in item &&
        typeof item.name === "string" &&
        typeof item.slug === "string" &&
        typeof item.description === "string"
      ) {
        return [item as CategoryDefinition];
      }
      return [];
    });
  } catch {
    return [];
  }
}

export function getCategorySlug(name: string): string {
  const definition = readCategoryDefinitions().find((item) => item.name === name);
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
  const definition = readCategoryDefinitions().find((item) => item.slug === slug);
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

  return readCategoryDefinitions().map((definition) => ({
    ...definition,
    count: posts.filter((post) => post.category === definition.name).length,
  }));
}
