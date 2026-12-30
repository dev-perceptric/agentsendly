// An email that came in, made safe to look at. The frame it goes in runs no scripts and takes no clicks (MailFrame);
// this stops it from fetching anything, so opening it tells the sender nothing.

const POLICY = "default-src 'none'; img-src data:; style-src 'unsafe-inline'; font-src data:; form-action 'none'; base-uri 'none'";
const HEAD = `<!doctype html><html><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${POLICY}"><style>body{margin:16px;font:14px/1.6 sans-serif;color:#1a1a1a;overflow-wrap:anywhere}img{max-width:100%}</style></head>`;

/** The policy comes before anything of theirs, and a policy can only be made stricter by a second one. */
export const originalHtml = (html: string) => `${HEAD}<body>${html.replace(/<meta[^>]*http-equiv[^>]*>/gi, "")}</body></html>`;
