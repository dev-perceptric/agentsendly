import { MARK, NAME } from "./logoMarks";

// AgentSendly's logo: an A whose crossbar is an envelope's flap, and the name. The wordmark goes where there's room, the A alone in
// small square spaces, the icon on a blue tile. Tones: light for paper, dark for ink and the blue.

type Props = {
  variant?: "wordmark" | "stacked" | "icon";
  tone?: "light" | "dark";
  className?: string;
  /** The accessible name; pass "" when a label next to it already says AgentSendly. */
  title?: string;
};

export function Logo({ variant = "wordmark", tone = "light", className = "", title = "AgentSendly" }: Props) {
  const a11y = title ? { role: "img", "aria-label": title } : { "aria-hidden": true };
  if (variant === "icon")
    return (
      <svg viewBox="0 0 48 48" className={`shrink-0 ${className}`} {...a11y}>
        <rect width="48" height="48" rx="8" className="fill-signal" />
        <path transform="translate(7.2 6.9) scale(1.4)" className="fill-white" d={MARK} />
      </svg>
    );
  const ink = tone === "dark" ? "fill-white" : "fill-ink";
  return (
    <svg viewBox={variant === "stacked" ? "0 0 24 24" : "0 0 148 24"} className={`shrink-0 ${className}`} {...a11y}>
      <path className={tone === "dark" ? ink : "fill-signal"} d={MARK} />
      {variant === "wordmark" ? <path className={ink} transform="translate(31 19)" d={NAME} /> : null}
    </svg>
  );
}
