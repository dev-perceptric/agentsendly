import type { Metadata } from "next";
import { BlogFrame, COL } from "@/components/blog/BlogFrame";
import { PostCard } from "@/components/blog/PostCard";
import { POSTS } from "@/content/blog";

const ABOUT = "Honest guides to email tools, with real prices, so you can pick the right one for your app.";
export const metadata: Metadata = { title: "Blog · AgentSendly", description: ABOUT, alternates: { canonical: "/blog" } };

export default function Blog() {
  const [first, ...rest] = POSTS;
  return (
    <BlogFrame>
      <main className={`${COL} flex-1 pt-14 pb-20 sm:pt-20`}>
        <header className="max-w-[720px]">
          <h1 className="font-title text-[40px] leading-[1.08] font-normal text-balance text-ink sm:text-[56px]">Find the right way to send your email</h1>
          <p className="mt-5 text-[17px] leading-relaxed text-muted">{ABOUT}</p>
        </header>
        <div className="mt-12 space-y-5">
          {first ? <PostCard post={first} wide /> : null}
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((p) => (
              <PostCard key={p.slug} post={p} />
            ))}
          </div>
        </div>
      </main>
    </BlogFrame>
  );
}
