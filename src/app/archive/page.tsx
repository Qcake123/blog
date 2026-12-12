import type { Metadata } from "next";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import { getAllPosts } from "@/lib/posts";

export const metadata: Metadata = {
  title: "归档",
  description: "按时间浏览全部文章。",
};

export default function ArchivePage() {
  const posts = getAllPosts();
  const years = Array.from(new Set(posts.map((post) => post.date.slice(0, 4)))).sort(
    (a, b) => (a < b ? 1 : -1),
  );

  return (
    <>
      <section className="page-heading">
        <h1>归档</h1>
        <p>按年份和月份查看全部文章，共 {posts.length} 篇。</p>
      </section>

      {years.map((year) => {
        const yearPosts = posts.filter((post) => post.date.startsWith(year));
        const months = Array.from(
          new Set(yearPosts.map((post) => post.date.slice(0, 7))),
        ).sort((a, b) => (a < b ? 1 : -1));

        return (
          <section className="section archive-year" key={year}>
            <div className="section-heading">
              <h2>
                <CalendarDays size={18} aria-hidden="true" />
                {year}
              </h2>
              <span className="archive-count">{yearPosts.length} 篇</span>
            </div>
            {months.map((month) => {
              const monthPosts = yearPosts.filter((post) =>
                post.date.startsWith(month),
              );
              return (
                <div className="archive-month" key={month}>
                  <h3>{Number(month.slice(5, 7))} 月</h3>
                  <ul className="archive-list">
                    {monthPosts.map((post) => (
                      <li key={post.slug}>
                        <time dateTime={post.date}>{post.date}</time>
                        {post.badge && (
                          <span className="post-badge">{post.badge}</span>
                        )}
                        <Link href={`/posts/${post.slug}/`}>{post.title}</Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </section>
        );
      })}
    </>
  );
}
