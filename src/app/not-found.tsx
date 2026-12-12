import Link from "next/link";

export default function NotFound() {
  return (
    <section className="section empty-state">
      <h1>页面不存在</h1>
      <p>你访问的内容可能已经移动或删除。</p>
      <Link href="/" className="text-link">
        返回首页
      </Link>
    </section>
  );
}
