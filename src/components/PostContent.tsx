import ReactMarkdown, { type Components } from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import remarkGfm from "remark-gfm";
import { withBasePath } from "@/lib/asset-path";

interface PostContentProps {
  content: string;
}

const components: Components = {
  a({ href = "", children, node, ...props }) {
    const resolvedHref = withBasePath(href);
    const external = /^https?:\/\//i.test(resolvedHref);

    return (
      <a
        href={resolvedHref}
        target={external ? "_blank" : undefined}
        rel={external ? "noreferrer" : undefined}
        {...props}
      >
        {children}
      </a>
    );
  },
  img({ src, alt, node, ...props }) {
    return (
      <img
        src={withBasePath(typeof src === "string" ? src : "")}
        alt={alt ?? ""}
        loading="lazy"
        {...props}
      />
    );
  },
};

export default function PostContent({ content }: PostContentProps) {
  return (
    <article className="prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={components}
      >
        {content}
      </ReactMarkdown>
    </article>
  );
}
