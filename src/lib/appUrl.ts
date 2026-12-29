/** Where the app itself is open, without a trailing slash. */
export const appUrl = () => (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
