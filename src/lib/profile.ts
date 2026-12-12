import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const profileFile = path.join(process.cwd(), "content", "profile.md");

export interface SiteProfile {
  nickname: string;
  avatar: string;
  bio: string;
}

export function getSiteProfile(): SiteProfile {
  const raw = fs.readFileSync(profileFile, "utf8");
  const { data, content } = matter(raw);

  return {
    nickname: typeof data.nickname === "string" ? data.nickname : "博主",
    avatar: typeof data.avatar === "string" ? data.avatar : "/images/avatar.jpg",
    bio: content.trim(),
  };
}
