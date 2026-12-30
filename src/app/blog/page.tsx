import type { Metadata } from "next";
import { BlogFrame, COL } from "@/components/blog/BlogFrame";
import { PostList } from "@/components/blog/PostList";
import { cardOf, livePosts } from "@/content/blog";

const ABOUT = "Detailed guides to email tools, with real prices and weak spots, so you can pick the right one for your app.";
export const metadata: Metadata = { title: "Blog · AgentSendly", description: ABOUT, alternates: { canonical: "/blog" } };
// Drawn on each visit, so a post shows up the minute its time comes.
export const dynamic = "force-dynamic";

export default function Blog() {
  return (
    <BlogFrame>
      <main className={`${COL} flex-1 pt-14 pb-20 sm:pt-20`}>
        <header className="max-w-[720px]">
          <h1 className="font-title text-[40px] leading-[1.08] font-normal text-balance text-ink sm:text-[56px]">Find the right way to send your email</h1>
          <p className="mt-5 text-[17px] leading-relaxed text-muted">{ABOUT}</p>
        </header>
        <PostList posts={livePosts().map(cardOf)} />
      </main>
    </BlogFrame>
  );
}
