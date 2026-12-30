import Link from "next/link";
import { postBy } from "@/content/blog";

// A post's text with its [links](/docs), **bold** and `code`. Nothing else is read as markup. A link to
// a post that isn't live yet is drawn as plain words until it is.

const PART = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|`([^`]+)`/g;
const POST = "/blog/";
const waiting = (href: string) => href.startsWith(POST) && !postBy(href.slice(POST.length));
const LINK = "text-ink underline decoration-signal-line decoration-2 underline-offset-4 hover:decoration-signal";

export function Rich({ children }: { children: string }) {
  const out: React.ReactNode[] = [];
  let end = 0;
  for (const m of children.matchAll(PART)) {
    if (m.index > end) out.push(children.slice(end, m.index));
    end = m.index + m[0].length;
    const [, text, href, bold, code] = m;
    if (href && waiting(href)) out.push(text);
    else if (href) out.push(href.startsWith("/") ? <Link key={end} href={href} className={LINK}>{text}</Link> : <a key={end} href={href} rel="noopener" className={LINK}>{text}</a>);
    else if (bold) out.push(<strong key={end} className="font-semibold text-ink">{bold}</strong>);
    else out.push(<code key={end} className="wrap-anywhere bg-chip px-1 py-0.5 font-mono text-[0.88em] text-ink">{code}</code>);
  }
  out.push(children.slice(end));
  return <>{out}</>;
}

/** The same text with its markup taken out, for search engines' data. */
export const plain = (s: string) => s.replace(PART, (_, text, _href, bold, code) => text ?? bold ?? code);
