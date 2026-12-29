// Where the app lives, for links and pictures in emails and for what the app shows to copy.
const URL_LIVE = "https://agentsendly.com";
/** The app's address: APP_URL on the server, the page's own in the browser. */
export const appBase = (env: Record<string, string | undefined> = typeof process === "undefined" ? {} : process.env): string => (typeof window !== "undefined" ? window.location.origin : env.APP_URL?.trim().replace(/\/+$/, "") || URL_LIVE);
/** Pictures emails show. Always the live address, so a saved email keeps its pictures wherever it was made. */
export const ART = `${URL_LIVE}/email`;
