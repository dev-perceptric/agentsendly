# Writing for the blog

One post is one file in `src/content/blog/posts`, listed in `src/content/blog/index.ts`. The page, the table of prices, the contents list and the search data are drawn from it.

## Adding a post

1. Take the next row of `plan.md`.
2. Read these right before you write, for the shape and the easy tone. Borrow how they explain, never their words:
   - [10 Lindy AI alternatives](https://www.gumloop.com/blog/lindy-ai-alternatives)
   - [16 best AI apps](https://www.gumloop.com/blog/best-ai-apps)
   - [8 best open weight AI models](https://www.gumloop.com/blog/open-weight-ai-models)
3. For a new tool, open its homepage and pricing page. Add its prices to `tools.ts`, its logo to `public/blog/logos/<id>.png` (180 x 180) and a picture of its homepage to `public/blog/shots/<id>.webp` (1440 x 900).
4. Write the post, then add its cover to `scripts/blog/covers.json` and run `node scripts/blog/covers.mjs <slug>`. The covers need Playwright, which isn't a dependency of the app.
5. Run `npm test`. `tests/blog.test.ts` checks the pictures, links, lengths and house rules.

## Rules

- Every price and feature comes from the company's own site. If you can't find it there, leave it out. When a page is unclear, say what it does show.
- Every tool gets its main features with the plan each one starts on, and honest weak spots. That includes AgentSendly, and every post says early on that it's ours.
- Never say we tested or used a tool unless we did.
- Never quote a rating or a customer without a source you opened.
- When another tool is the better choice for someone, say so.
- Headings are plain labels, with a question only where a reader would ask one.
- Write to "you", in plain words, and give a reason with each tip. Two posts about the same tool must not repeat each other's sentences.

## Keeping it right

Prices move. Every 90 days, check each pricing page again, fix `tools.ts`, change `CHECKED` there and the `updated` date of the posts it touched.
