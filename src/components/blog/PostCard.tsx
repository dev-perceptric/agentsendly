import Image from "next/image";
import Link from "next/link";
import type { Card } from "@/content/blog/types";
import { dateOf } from "./date";

/** A post in the list. `wide` is the newest one, with its cover beside the words. */
export function PostCard({ post, wide = false }: { post: Card; wide?: boolean }) {
  return (
    <article className={`group relative overflow-hidden rounded-lg bg-panel p-2 shadow-[0_0_0_1px_var(--border-medium)] transition-shadow hover:shadow-[0_0_0_1px_var(--text-primary)] ${wide ? "md:grid md:grid-cols-[1.25fr_1fr]" : ""}`}>
      <Image src={`/blog/covers/${post.slug}.webp`} alt="" width={1200} height={630} priority={wide} sizes={wide ? "(min-width: 768px) 620px, 100vw" : "(min-width: 768px) 360px, 100vw"} className="w-full rounded-md" />
      <div className={`flex flex-col items-start ${wide ? "justify-center p-4 md:p-8" : "p-4"}`}>
        <p className="font-mono text-[13px] text-muted">{dateOf(post.published)}, {post.minutes} min read</p>
        <h2 className={`mt-3 font-title leading-[1.15] font-normal text-balance text-ink ${wide ? "text-[28px] sm:text-[34px]" : "text-[22px]"}`}>
          <Link href={`/blog/${post.slug}`} className="after:absolute after:inset-0">{post.title}</Link>
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-muted">{post.description}</p>
        <span className="mt-4 bg-chip px-2 py-1 font-mono text-[13px] text-ink">{post.tools ? `${post.tools} tools` : post.category}</span>
      </div>
    </article>
  );
}
