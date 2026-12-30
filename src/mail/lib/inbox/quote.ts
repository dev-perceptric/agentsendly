// What someone wrote, apart from the earlier email their mail program put under it. When in doubt it all counts as
// theirs: showing too much is a smaller mistake than hiding a sentence.

// "On Tue, 30 Dec 2026 at 10:01, Ana <ana@x.com> wrote:", also over two lines, and in the languages mail programs use most.
const HEADS = [
  /^On\s[\s\S]{4,300}?\swrote:\s*$/im,
  /^(Le|Il|El|Em|Op|Am|Den)\s[\s\S]{4,300}?\s(a écrit|ha scritto|escribió|escreveu|schreef|schrieb[\s\S]{0,120}?|skrev[\s\S]{0,120}?)\s*:\s*$/im,
  /^-{3,}\s*(Original Message|Forwarded message|Ursprüngliche Nachricht|Message d'origine|Mensaje original)\s*-{3,}\s*$/im,
  // Outlook: a "From:" line with a "Sent:" or "Date:" line right under it.
  /^_{5,}\s*\r?\n\*?From:/im,
  /^\*?From:\*?\s.{1,300}\r?\n\*?(Sent|Date|To):/im,
];
const HEAD_LINES = 4;

export function splitQuote(text: string): { body: string; quoted: string } {
  const all = text.replace(/\r\n?/g, "\n");
  let cut = all.length;
  for (const re of HEADS) {
    const m = re.exec(all);
    // A head runs over a few lines at most: anything longer only happened to end in "wrote:".
    if (m && m.index < cut && m[0].split("\n").length <= HEAD_LINES) cut = m.index;
  }
  // Lines with ">" that run to the end, with no head we know.
  const lines = all.slice(0, cut).split("\n");
  let end = lines.length;
  while (end > 0 && (/^\s*>/.test(lines[end - 1]!) || !lines[end - 1]!.trim())) end--;
  if (lines.slice(end).some((l) => /^\s*>/.test(l))) cut = lines.slice(0, end).join("\n").length;
  const body = all.slice(0, cut).trim();
  // Someone who wrote only under the quote, or nothing at all: show everything.
  if (!body) return { body: all.trim(), quoted: "" };
  return { body, quoted: all.slice(cut).trim() };
}
