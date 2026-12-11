import ReactMarkdown from "react-markdown";
import rehypeHighlight from "rehype-highlight";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import { taskItem } from "./markdown-a11y";
import remarkMath from "remark-math";
import "katex/dist/katex.min.css";

/**
 * Bài giảng chi tiết (Markdown + công thức $…$ + code highlight).
 * Server component: render sẵn lúc build, không thêm JS phía client.
 */
export function LessonView({ source }: { source: string }) {
  return (
    <div className="lesson prose prose-neutral max-w-none dark:prose-invert prose-headings:scroll-mt-20 prose-h2:text-xl prose-h3:text-lg prose-pre:overflow-x-auto prose-pre:rounded-lg prose-pre:bg-neutral-100 prose-pre:text-neutral-900 dark:prose-pre:bg-neutral-900 dark:prose-pre:text-neutral-100 prose-code:before:content-none prose-code:after:content-none prose-table:block prose-table:overflow-x-auto">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[
          [rehypeKatex, { strict: false }],
          [rehypeHighlight, { detect: false }],
        ]}
        components={{
          pre: ({ node: _node, ...props }) => <pre tabIndex={0} {...props} />,
          li: ({ node: _node, className, children, ...props }) => (
            <li className={className} {...props}>
              {className?.includes("task-list-item") ? taskItem(children) : children}
            </li>
          ),
          a: ({ href, children }) => {
            const external = href?.startsWith("http");
            return external ? (
              <a href={href} target="_blank" rel="noopener noreferrer">
                {children}
              </a>
            ) : (
              <a href={href}>{children}</a>
            );
          },
        }}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
