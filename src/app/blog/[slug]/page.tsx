import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BlogFrame, COL, PLAIN, PRIMARY } from "@/components/blog/BlogFrame";
import { Contents, type Entry } from "@/components/blog/Contents";
import { dateOf } from "@/components/blog/date";
import { PostCard } from "@/components/blog/PostCard";
import { plain, Rich } from "@/components/blog/Rich";
import { cardOf, minutesOf, postBy, relatedTo } from "@/content/blog";
import { CHECKED, NO_SHOT, TOOLS, type Tool, type ToolId } from "@/content/blog/tools";
import type { Item, Post, Sample, Section, Table } from "@/content/blog/types";
import { CodeBlock } from "@/components/CodeBlock";
import { CopyButton } from "@/components/ui";
import { jsonForHtml } from "@/lib/jsonForHtml";

// One post: the title and cover, a list of its sections, the tools with their prices, a table, and the questions. A
// how-to guide has no tools, so it's the sections and the questions.

type Props = { params: Promise<{ slug: string }> };
// Drawn on each visit, so a post opens the minute its time comes and is a 404 before that.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = postBy((await params).slug);
  if (!post) return {};
  const { title, description, slug, published, updated } = post;
  return {
    title: `${title} · AgentSendly`, description, alternates: { canonical: `/blog/${slug}` },
    openGraph: { type: "article", title, description, siteName: "AgentSendly", url: `/blog/${slug}`, publishedTime: published, modifiedTime: updated, images: [{ url: `/blog/covers/${slug}.jpg`, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description, images: [`/blog/covers/${slug}.jpg`] },
  };
}

const H2 = "scroll-mt-24 font-title text-[28px] leading-tight font-normal text-balance text-ink sm:text-[32px]";
const LIST = "list-disc space-y-2.5 pl-5 marker:text-signal";
const RELATED = 3;
const toolOf = (id: ToolId): Tool => TOOLS[id];
const host = (site: string) => (site.startsWith("/") ? "agentsendly.com" : new URL(site).hostname.replace(/^www\./, ""));

function Grid({ table }: { table: Table }) {
  return (
    <div className="relative -mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0">
      <table className="w-full min-w-[560px] border-collapse text-left text-[14px]">
        <thead>
          <tr className="border-b border-line-strong text-ink">{table.head.map((h) => <th key={h} scope="col" className="py-3 pr-4 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody>
          {table.rows.map(([name, ...cells]) => (
            <tr key={name} className="border-b border-line align-top">
              <th scope="row" className="py-3 pr-4 font-medium text-ink">{name}</th>
              {cells.map((c, i) => <td key={i} className="py-3 pr-4"><Rich>{c}</Rich></td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** An email to copy, drawn like one. */
const Letter = ({ email }: { email: Sample }) => (
  <figure className="overflow-hidden rounded-lg bg-panel shadow-[0_0_0_1px_var(--border-medium)]">
    <figcaption className="flex min-h-12 items-center justify-between gap-3 border-b border-line py-1.5 pr-2 pl-5 font-mono text-[13px] text-muted">
      <span>{email.name}</span>
      <CopyButton text={[`Subject: ${email.subject}`, ...email.text].join("\n\n")} label="Copy this email" />
    </figcaption>
    <div className="px-5 py-5">
      <p className="border-b border-line pb-3 text-[15px]"><span className="text-muted">Subject:</span> <span className="font-medium text-ink">{email.subject}</span></p>
      <div className="mt-4 space-y-3 text-[15px] leading-relaxed text-ink">{email.text.map((t) => <p key={t} className="whitespace-pre-line wrap-anywhere">{t}</p>)}</div>
    </div>
  </figure>
);

function Part({ section }: { section: Section }) {
  return (
    <section className="space-y-5">
      <h2 id={section.id} className={H2}>{section.title}</h2>
      {section.blocks.map((b, i) =>
        "p" in b ? <p key={i}><Rich>{b.p}</Rich></p>
        : "table" in b ? <Grid key={i} table={b.table} />
        : "code" in b ? <CodeBlock key={i} name={b.name} code={b.code} />
        : "email" in b ? <Letter key={i} email={b.email} />
        : "steps" in b ? <ol key={i} className="list-decimal space-y-3 pl-6 marker:font-mono marker:text-signal-ink">{b.steps.map((t) => <li key={t} className="pl-1.5"><Rich>{t}</Rich></li>)}</ol>
        : <ul key={i} className={LIST}>{b.list.map((t) => <li key={t}><Rich>{t}</Rich></li>)}</ul>,
      )}
    </section>
  );
}

function Marks({ title, items, mark, tone }: { title: string; items: string[]; mark: string; tone: string }) {
  return (
    <div>
      <h4 className="font-medium text-ink">{title}</h4>
      <ul className="mt-2.5 space-y-2">
        {items.map((t) => (
          <li key={t} className="flex gap-2.5">
            <span aria-hidden="true" className={`mt-[3px] flex size-[18px] shrink-0 items-center justify-center font-mono text-[13px] leading-none ${tone}`}>{mark}</span>
            <span>{t}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ToolPart({ item, n }: { item: Item; n: number }) {
  const t = toolOf(item.tool);
  const here = item.tool === "agentsendly";
  return (
    <section className="space-y-5 border-t border-line pt-10">
      <h3 id={item.tool} className="flex scroll-mt-24 items-center gap-3 font-title text-[24px] font-normal text-ink">
        <Image src={`/blog/logos/${item.tool}.png`} alt="" width={36} height={36} className="size-9 rounded-md shadow-[0_0_0_1px_var(--border-medium)]" />
        {n}. {t.name}
      </h3>
      {NO_SHOT.includes(item.tool) ? null : (
        <figure className="overflow-hidden rounded-lg bg-panel shadow-[0_0_0_1px_var(--border-medium)]">
          <div className="flex h-9 items-center gap-1.5 border-b border-line px-3">
            <i className="size-2 bg-line-strong" /><i className="size-2 bg-line-strong" /><i className="size-2 bg-line-strong" />
            <span className="ml-2 font-mono text-[12px] text-muted">{host(t.site)}</span>
          </div>
          <Image src={`/blog/shots/${item.tool}.webp`} alt={`The ${t.name} homepage in ${CHECKED}`} width={1440} height={900} sizes="(min-width: 1024px) 720px, 100vw" className="w-full" />
        </figure>
      )}
      <dl className="grid gap-x-6 gap-y-1 border-y border-line py-4 sm:grid-cols-[130px_1fr] sm:gap-y-2.5">
        {[["Best for", item.best], ["Pricing", t.price], ["Free plan", t.free], ["What we like", item.like]].map(([k, v]) => (
          <div key={k} className="contents">
            <dt className="font-medium text-ink max-sm:mt-2">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      {item.body.map((p) => <p key={p}><Rich>{p}</Rich></p>)}
      <div>
        <h4 className="font-medium text-ink">Here are {t.name}’s main features:</h4>
        <ul className="mt-2.5 divide-y divide-line border-y border-line">
          {item.features.map(([what, plan]) => (
            <li key={what} className="flex justify-between gap-x-6 gap-y-0.5 py-2.5 max-sm:flex-col">
              <span>{what}</span>
              <span className="text-[14px] text-muted sm:text-right">{plan}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="grid gap-6 sm:grid-cols-2">
        <Marks title="What’s good" items={item.good} mark="+" tone="bg-signal-soft text-signal-ink" />
        <Marks title="What could be better" items={item.improve} mark="−" tone="bg-chip text-ink" />
      </div>
      <div>
        <h4 className="font-medium text-ink">{t.name} pricing</h4>
        <ul className={`mt-2.5 ${LIST}`}>{t.plans.map((p) => <li key={p}>{p}</li>)}</ul>
      </div>
      <dl className="grid gap-4 border-y border-line py-5 sm:grid-cols-2 sm:gap-6">
        <div><dt className="font-medium text-ink">Pick {t.name} if</dt><dd className="mt-1.5"><Rich>{item.pick}</Rich></dd></div>
        <div><dt className="font-medium text-ink">Look elsewhere if</dt><dd className="mt-1.5"><Rich>{item.skip}</Rich></dd></div>
      </dl>
      <p><Rich>{item.wrap}</Rich></p>
      <p>
        {here ? <Link href="/signup" className={PRIMARY}>Try AgentSendly</Link> : <a href={t.site} rel="noopener nofollow" target="_blank" className={PLAIN}>Visit {t.name}</a>}
      </p>
    </section>
  );
}

const Tools = ({ post }: { post: Post }) => (
  <section className="space-y-10">
    <div className="space-y-5">
      <h2 id="tools" className={H2}>{post.listTitle}</h2>
      <p><Rich>{post.listIntro}</Rich></p>
      <ol className="list-decimal space-y-1.5 pl-9 marker:font-mono marker:text-signal-ink">
        {post.items.map((i) => (
          <li key={i.tool} className="pl-1.5"><a href={`#${i.tool}`} className="font-medium text-ink underline decoration-signal-line decoration-2 underline-offset-4 hover:decoration-signal">{toolOf(i.tool).name}</a>: {i.best}</li>
        ))}
      </ol>
    </div>
    {post.items.map((i, n) => <ToolPart key={i.tool} item={i} n={n + 1} />)}
  </section>
);

const PRICED_MIN = 0.5;
function Compare({ items }: { items: Item[] }) {
  const tools = items.map(({ tool }) => ({ id: tool, ...toolOf(tool) }));
  const volume = tools.filter((t) => t.at50k).length / tools.length > PRICED_MIN;
  return (
    <section className="space-y-5">
      <h2 id="compare" className={H2}>Prices side by side</h2>
      <p>{volume ? "Free plans look similar until you put them next to each other. The last column is what each company asks for 50,000 emails a month, so you can see how prices hold up as you grow." : "Here’s every tool in this guide in one place, so you can compare what’s free and where paid plans begin."}</p>
      <Grid table={{ head: ["Tool", "Free", "Paid plans", ...(volume ? ["50,000 emails a month"] : [])], rows: tools.map((t) => [t.name, t.free, t.price, ...(volume ? [t.at50k ?? "Priced another way"] : [])]) }} />
      <p className="text-[14px] text-muted">Prices are in US dollars unless marked, from each company’s own site in {CHECKED}. Taxes and extra usage can add to them.</p>
    </section>
  );
}

const dataOf = (post: Post) => ({
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "BlogPosting", headline: post.title, description: post.description, datePublished: post.published, dateModified: post.updated, author: { "@type": "Organization", name: "AgentSendly" }, publisher: { "@type": "Organization", name: "AgentSendly" } },
    ...(post.items.length ? [{ "@type": "ItemList", itemListElement: post.items.map((i, n) => ({ "@type": "ListItem", position: n + 1, name: toolOf(i.tool).name })) }] : []),
    { "@type": "FAQPage", mainEntity: post.faq.map(([name, text]) => ({ "@type": "Question", name, acceptedAnswer: { "@type": "Answer", text: plain(text) } })) },
  ],
});

export default async function BlogPost({ params }: Props) {
  const post = postBy((await params).slug);
  if (!post) notFound();
  const entries: Entry[] = [
    ...post.before,
    ...(post.items.length
      ? [
          { id: "tools", title: post.listTitle },
          ...post.items.map((i, n) => ({ id: i.tool, title: `${n + 1}. ${toolOf(i.tool).name}`, sub: true })),
          { id: "compare", title: "Prices side by side" },
        ]
      : []),
    ...post.afterList,
    { id: "faq", title: "Questions people ask" },
  ].map(({ id, title, ...rest }) => ({ id, title, sub: "sub" in rest }));
  const more = relatedTo(post, RELATED);
  return (
    <BlogFrame>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonForHtml(dataOf(post)) }} />
      <main className={`${COL} flex-1 pt-10 pb-20 sm:pt-14`}>
        <header>
          <p className="text-[14px] text-muted"><Link href="/blog" className="hover:text-ink">Blog</Link> / {post.category}</p>
          <div className="mt-5 grid items-end gap-6 lg:grid-cols-[1fr_auto] lg:gap-16">
            <h1 className="max-w-[760px] font-title text-[38px] leading-[1.08] font-normal text-balance text-ink sm:text-[56px]">{post.title}</h1>
            <p className="font-mono text-[13px] leading-relaxed text-muted">Updated {dateOf(post.updated)}<br />By the AgentSendly team<br />{minutesOf(post)} min read</p>
          </div>
          <Image src={`/blog/covers/${post.slug}.webp`} alt="" width={2400} height={1260} priority sizes="(min-width: 1168px) 1104px, 100vw" className="mt-10 w-full rounded-lg shadow-[0_0_0_1px_var(--border-medium)]" />
        </header>
        <div className="mt-12 grid gap-10 lg:grid-cols-[230px_minmax(0,720px)] lg:gap-16">
          <div><Contents entries={entries} /></div>
          <article className="min-w-0 space-y-14 text-[16px] leading-[1.7] text-body">
            <div className="space-y-5">{post.intro.map((p) => <p key={p}><Rich>{p}</Rich></p>)}</div>
            {post.before.map((s) => <Part key={s.id} section={s} />)}
            {post.items.length ? <Tools post={post} /> : null}
            {post.items.length ? <Compare items={post.items} /> : null}
            {post.afterList.map((s) => <Part key={s.id} section={s} />)}
            <section className="space-y-5">
              <h2 id="faq" className={H2}>Questions people ask</h2>
              <div className="divide-y divide-line border-y border-line">
                {post.faq.map(([q, a]) => (
                  <div key={q} className="py-5">
                    <h3 className="font-medium text-ink">{q}</h3>
                    <p className="mt-2"><Rich>{a}</Rich></p>
                  </div>
                ))}
              </div>
            </section>
            <div className="space-y-5">{post.close.map((p) => <p key={p}><Rich>{p}</Rich></p>)}</div>
          </article>
        </div>
        {more.length ? (
          <section className="mt-20 border-t border-line pt-10">
            <h2 className="font-title text-[28px] font-normal text-ink">Keep reading</h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{more.map((p) => <PostCard key={p.slug} post={cardOf(p)} />)}</div>
          </section>
        ) : null}
      </main>
    </BlogFrame>
  );
}
