import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Link } from "react-router-dom";

/** Convert bare tel:/mailto: text to proper markdown links */
function preProcess(text: string): string {
  let out = text;
  // Bare emails not already in a link
  out = out.replace(
    /(?<!\[)(?<!\()([a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,})(?!\])/g,
    (match) => `[${match}](mailto:${match})`
  );
  // Bare Indian phone numbers not already in a link  +91-XX / 0XX / +91 XX
  out = out.replace(
    /(?<!\[)(?<!\()((?:\+91[\s\-]?)?(?:[6-9]\d{9}|0\d{10}|\d{5}[\s\-]\d{5}))(?!\])/g,
    (match) => {
      const clean = match.replace(/[\s\-]/g, "");
      const tel = clean.startsWith("0") ? "+91" + clean.slice(1) : clean.startsWith("+") ? clean : "+91" + clean;
      return `[${match.trim()}](tel:${tel})`;
    }
  );
  return out;
}

const isInternal = (href: string) => href.startsWith("/") && !href.startsWith("//");

/* eslint-disable @typescript-eslint/no-explicit-any */
const components: Record<string, any> = {
  // ── Links — always clickable ──
  a({ href, children }: any) {
    if (!href) return <span>{children}</span>;
    if (isInternal(href)) {
      return <Link to={href} className="text-indigo-600 dark:text-indigo-400 underline underline-offset-2 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors font-medium">{children}</Link>;
    }
    const isTel  = href.startsWith("tel:");
    const isMail = href.startsWith("mailto:");
    return (
      <a href={href}
        className={`underline underline-offset-2 transition-colors font-medium ${isTel || isMail ? "text-emerald-600 dark:text-emerald-400 hover:text-emerald-800" : "text-indigo-600 dark:text-indigo-400 hover:text-indigo-800"}`}
        target={isTel || isMail ? undefined : "_blank"}
        rel={isTel || isMail ? undefined : "noopener noreferrer"}
      >{children}</a>
    );
  },

  // ── Tables ──
  table({ children }: any) {
    return (
      <div className="overflow-x-auto my-3 rounded-xl border border-slate-200 dark:border-slate-700">
        <table className="min-w-full text-xs">{children}</table>
      </div>
    );
  },
  thead({ children }: any) {
    return <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">{children}</thead>;
  },
  th({ children }: any) {
    return <th className="px-3 py-2 text-left font-semibold text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wide">{children}</th>;
  },
  td({ children }: any) {
    return <td className="px-3 py-2.5 border-b border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300">{children}</td>;
  },

  // ── Headings ──
  h2({ children }: any) {
    return <h2 className="text-base font-black text-slate-900 dark:text-white mt-1 mb-2 first:mt-0 leading-tight">{children}</h2>;
  },
  h3({ children }: any) {
    return <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100 mt-3 mb-1.5 leading-tight">{children}</h3>;
  },
  h4({ children }: any) {
    return <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mt-2 mb-1">{children}</h4>;
  },

  // ── Paragraphs ──
  p({ children }: any) {
    return <p className="text-sm text-slate-700 dark:text-slate-300 my-1.5 leading-relaxed last:mb-0">{children}</p>;
  },

  // ── Lists ──
  ul({ children }: any) {
    return <ul className="my-2 space-y-1 pl-0">{children}</ul>;
  },
  ol({ children }: any) {
    return <ol className="list-decimal pl-5 my-2 space-y-1">{children}</ol>;
  },
  li({ children }: any) {
    return (
      <li className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
        <span className="text-indigo-500 font-bold mt-0.5 flex-shrink-0">›</span>
        <span>{children}</span>
      </li>
    );
  },

  // ── Inline ──
  strong({ children }: any) {
    return <strong className="font-bold text-slate-900 dark:text-white">{children}</strong>;
  },
  em({ children }: any) {
    return <em className="italic text-slate-500 dark:text-slate-400">{children}</em>;
  },
  code({ children, inline }: any) {
    if (inline) {
      return <code className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 text-xs font-mono border border-slate-200 dark:border-slate-700">{children}</code>;
    }
    return <code className="block text-xs font-mono">{children}</code>;
  },
  pre({ children }: any) {
    return <pre className="my-3 p-4 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-x-auto text-xs font-mono border border-slate-200 dark:border-slate-700">{children}</pre>;
  },

  // ── Block elements ──
  hr() {
    return <hr className="my-3 border-slate-200 dark:border-slate-700" />;
  },
  blockquote({ children }: any) {
    return (
      <blockquote className="border-l-2 border-indigo-400 pl-3 my-2 text-slate-500 dark:text-slate-400 italic">
        {children}
      </blockquote>
    );
  },
};

export default function MarkdownContent({ content }: { content: string }) {
  return (
    <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
      {preProcess(content)}
    </ReactMarkdown>
  );
}
