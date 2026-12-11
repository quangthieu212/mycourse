import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { taskItem } from "./markdown-a11y";

/** Hiển thị Markdown an toàn (không render HTML thô). */
export function MarkdownView({ source }: { source: string }) {
  return (
    <div className="space-y-2 break-words text-sm leading-relaxed [&_a]:text-emerald-700 [&_a]:underline dark:[&_a]:text-emerald-400 [&_code]:rounded [&_code]:bg-neutral-100 [&_code]:px-1 [&_code]:font-mono dark:[&_code]:bg-neutral-800 [&_h1]:text-lg [&_h1]:font-semibold [&_h2]:font-semibold [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-neutral-100 [&_pre]:p-3 dark:[&_pre]:bg-neutral-800 [&_ul]:list-disc [&_ul]:pl-5 [&_blockquote]:border-l-4 [&_blockquote]:border-neutral-300 [&_blockquote]:pl-3 [&_table]:border-collapse [&_td]:border [&_td]:px-2 [&_th]:border [&_th]:px-2">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          pre: ({ node: _node, ...props }) => <pre tabIndex={0} {...props} />,
          li: ({ node: _node, className, children, ...props }) => (
            <li className={className} {...props}>
              {className?.includes("task-list-item") ? taskItem(children) : children}
            </li>
          ),
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          ),
        }}
      >
        {source}
      </ReactMarkdown>
    </div>
  );
}
