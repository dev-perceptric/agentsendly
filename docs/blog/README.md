# Writing for the blog

One post is one file in `src/content/blog/posts`. The page, the price table, the contents list and the search data are drawn from it. Its time in `src/content/blog/schedule.ts` decides when the site shows it, so a post goes live by itself, with no deploy.

## Adding a post

1. Pick a search no post in `plan.md` already answers, and add the post there with its time.
2. For a new tool, read its homepage and pricing page. Add its prices to `src/content/blog/tools`, its notes to `facts/<id>.md`, its logo to `public/blog/logos/<id>.png` (180 x 180) and a picture of its homepage to `public/blog/shots/<id>.webp` (1440 x 900).
3. Write the post, run `node scripts/blog/index.mjs`, and give it a time in `schedule.ts`.
4. Add its line to `scripts/blog/covers.json` and run `node scripts/blog/covers.mjs <slug>`. The covers need Playwright, which isn't a dependency of the app.
5. Run `npm test`. `tests/blog.test.ts` checks the pictures, links, lengths, repeats and house rules.

## Adding a how-to guide

A guide is a post with sections in place of tools: `guide({ ... })` from `types.ts`, with `hard-bounce-vs-soft-bounce.ts` as the model. It needs no tools, logos or prices, and it names three posts to read next. It must be useful with any tool, and one section near the end shows how AgentSendly does it. Checked facts and their sources are in `facts/guides.md`. Guides are written in a professional, even tone: full sentences, few jokes and nothing punchy. Steps 1, 3, 4 and 5 above apply.

## The voice

A senior reviewer who knows email well and respects the reader. Professional, precise and warm, in words a 9th grader can read.

- Talk to "you", and use contractions. Mix short and long sentences.
- Explain a term the first time it appears, in a few words in brackets or the next sentence.
- Say what a fact means for the reader. "Logs are kept for 1 day" becomes useful with "so a customer who writes on Monday about Friday's receipt can't be answered from the log."
- Give a reason with each piece of advice, and offer it gently: "try", "it helps to", "a good rule is".
- Be fair. Name what every tool does well before what it lacks, and never sneer.
- Open with the reader's situation. Close with one useful next step and a warm last line.
- Headings are plain labels, with a question only where a reader would ask one.

Please avoid: "Not X, Y" and "X, not Y" contrasts; groups of three used for rhythm; the word "quietly"; hype (delve, unlock, leverage, seamless, robust, game-changer, supercharge, effortless, powerful, cutting-edge); "Great question", "Let's dive in", "I hope this helps"; "obviously", "simply", "just" when it makes a task sound easy; "Furthermore", "Moreover"; long dashes; ALL CAPS; stacked exclamation points; sarcasm.

## The rules

- Review every tool in the third person, AgentSendly too: same depth, same tone, same honest weak spots. Don't write "our product" or "we built". Don't claim to be independent, unbiased or a neutral third party either: the blog's name is on every page.
- Every price, limit and feature comes from the notes in `facts/` or from the company's own site. If you can't find it there, leave it out.
- Prices in the text must match `tools`. Never invent a number.
- Never say that anyone tested, tried, used or timed a tool, and never invent an anecdote, customer, quote or rating.
- When another tool is the better choice for a reader, say so plainly. AgentSendly leads a list only when it's a true fit for that topic, and it's left out where it has nothing to offer.
- Every tool gets its main features with the plan each one starts on.
- Two posts must never share a sentence, even about the same tool. Write each review from that post's angle. A test checks.
- Legal topics (HIPAA, GDPR) get a plain line saying it isn't legal advice.

## Keeping it right

Prices move. Every 90 days, read each pricing page again, fix `tools` and `facts`, change `CHECKED`, and set `updated` in the posts it touched.
