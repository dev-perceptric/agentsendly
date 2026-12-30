/** JSON for a <script> tag in a page: "<" is escaped, so no text in it can close the tag. */
export const jsonForHtml = (v: unknown) => JSON.stringify(v).replaceAll("<", "\\u003c");
