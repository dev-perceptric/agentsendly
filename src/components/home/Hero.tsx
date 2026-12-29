"use client";

import { useEffect, useRef, useState } from "react";
import { siClaude, siGmail, siGmx, siHey, siIcloud, siOpenai, siProton, siZoho } from "simple-icons";
import { decode, dissolve, globe, onView, run, still, type Field } from "@/lib/pixels";
import { PixelField } from "../PixelField";
import { Drawn, Icon, PATHS, type IconName } from "./parts";

// The top of the homepage. Your app or your AI asks, the letters jump, the email goes one of three ways, gets checked and
// lands in an inbox, over and over. The drawing is one SVG with a wide and a tall layout; the figure and the globe sit on it.

const SIZE = 24;
const ASKERS = [{ path: PATHS.code, line: true }, { path: siClaude.path, fill: `#${siClaude.hex}` }, { path: siOpenai.path }] as { path: string; line?: boolean; fill?: string }[];
/** What you see at each moment: who asks, the way it goes, and the words in the status box. */
const ROUTES: { icon: IconName; title: string; line: string; asked: string; took: string; landed: string; letters: number }[] = [
  { icon: "send", title: "Send now", line: "Out in seconds", asked: "POST /emails/send", took: "202 queued", landed: "Delivered", letters: 1 },
  { icon: "clock", title: "Schedule it", line: "Up to 7 days ahead", asked: "Claude: send email", took: "Set: Thu 8:00", landed: "Delivered Thu 8:00", letters: 1 },
  { icon: "list", title: "Send a batch", line: "Up to 100 in one call", asked: "ChatGPT: send 100", took: "100 queued", landed: "100 sent", letters: 3 },
];
const INBOXES = [siGmail, siIcloud, siProton, siZoho, siHey, siGmx];
// Each step starts on the moment that causes it, and a finished one rests a while before the next.
const BEATS = [["ask", 0], ["go", 750], ["card", 1650], ["out", 2300], ["land", 3200], ["next", 4900]] as const;
type Beat = (typeof BEATS)[number][0];

const box = (x: number, y: number, w: number, h: number, r: number, k: string) => `<path class="${k}" d="M${x + r} ${y}h${w - 2 * r}l${r} ${r}v${h - 2 * r}l${-r} ${r}h${-(w - 2 * r)}l${-r} ${-r}v${-(h - 2 * r)}z"/>`;
const icon = (d: string, x: number, y: number, s: number, more = 'class="ic"') => `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 ${SIZE} ${SIZE}"><path ${more} d="${d}"/></svg>`;
const pill = (x: number, y: number, w: number, s: string) => `<rect class="pl" x="${x}" y="${y}" width="${w}" height="40" rx="20"/><text x="${x + w / 2}" y="${y + 25}" text-anchor="middle">${s}</text>`;
const asker = (x: number, y: number, i: number) => {
  const a = ASKERS[i]!;
  return `<g class="a" data-a="${i}">${box(x, y, 64, 64, 6, "sq")}${icon(a.path, x + 18, y + 18, 28, a.line ? 'class="ic"' : `fill="${a.fill ?? "#13100c"}"`)}</g>`;
};
const inbox = (x: number, y: number, i: number) => `<g class="n">${box(x, y, 40, 40, 4, "sq")}${icon(INBOXES[i]!.path, x + 10, y + 10, 20, `fill="#${INBOXES[i]!.hex}"`)}</g>`;
const card = (x: number, y: number, i: number) => {
  const r = ROUTES[i]!;
  return `<g class="c" data-i="${i}">${box(x, y, 288, 80, 9, "bx")}${box(x + 6, y + 6, 68, 68, 6, "sq")}${icon(PATHS[r.icon], x + 26, y + 26, 28)}<text class="s" x="${x + 90}" y="${y + 37}">${r.title}</text><text class="m" x="${x + 90}" y="${y + 60}">${r.line}</text></g>`;
};
const status = (x: number, y: number, w: number) =>
  `<g class="st"><rect class="s0" x="${x}" y="${y}" width="${w}" height="51"/><rect class="s1" x="${x + 6}" y="${y + 6}" width="${w - 12}" height="39"/><rect class="s2" x="${x + 11}" y="${y + 11}" width="29" height="29"/>${icon(PATHS.check, x + 17, y + 17, 17)}<text class="m k" x="${x + 50}" y="${y + 30}"></text></g>`;

type Place = [x: number, y: number, w: number];
function layout(wide: boolean): { size: [number, number]; lines: [string, string, string][]; nodes: string; figure: Place; world: Place } {
  if (wide) {
    const Y = [92, 216, 340];
    const cy = 216;
    const bend = (y: number, x0: number, x1: number, to: number) => {
      if (y === cy) return `M${x0} ${cy}H${to}`;
      const s = y > cy ? 10 : -10;
      return `M${x0} ${y}H${x1}L${x1 + 10} ${y - s}V${cy + s}L${x1 + 20} ${cy}H${to}`;
    };
    const around: [number, number][] = [[972, 74], [1050, 46], [1128, 74], [972, 318], [1050, 346], [1128, 318]];
    return {
      size: [1200, 420],
      lines: Y.map((y) => {
        const s = y > cy ? 10 : -10;
        return [bend(y, 96, 122, 230), y === cy ? `M430 ${cy}H500` : `M430 ${cy}H450L460 ${cy + s}V${y - s}L470 ${y}H500`, bend(y, 788, 806, 984)];
      }),
      nodes: Y.map((y, i) => asker(32, y - 32, i)).join("") + status(196, 346, 216) + Y.map((y, i) => card(500, y - 40, i)).join("") + pill(850, cy - 20, 96, "Checked") + around.map(([x, y], i) => inbox(x, y, i)).join(""),
      figure: [112, 48, 384],
      world: [980, 126, 180],
    };
  }
  const Y = [462, 554, 646];
  const X = [90, 180, 270];
  const around: [number, number][] = [[28, 806], [16, 872], [28, 938], [292, 806], [304, 872], [292, 938]];
  return {
    size: [360, 996],
    lines: Y.map((y, i) => [i === 1 ? "M180 74V180" : `M${X[i]} 74V92L${X[i]! + (i ? -10 : 10)} 102H${i ? 190 : 170}L180 112V180`, `M72 382H30L22 390V${y + 4}L30 ${y + 12}H36`, "M180 698V800"]),
    nodes: X.map((x, i) => asker(x - 32, 10, i)).join("") + status(72, 356, 216) + Y.map((y, i) => card(36, y - 28, i)).join("") + pill(132, 716, 96, "Checked") + around.map(([x, y], i) => inbox(x, y, i)).join(""),
    figure: [30, 114, 300],
    world: [96, 808, 168],
  };
}

export function Hero({ children }: { children: React.ReactNode }) {
  const title = useRef<HTMLHeadingElement>(null);
  const sky = useRef<Field>(null);
  useEffect(() => (title.current ? dissolve(title.current, { color: "#fdfcfc", size: 14, time: 620 }) : undefined), []);
  return (
    <section className="hero" id="home" data-field="">
      <PixelField kind="rise" onReady={(f) => { sky.current = f; }} />
      <div className="in px">
        <div className="hh">
          <h1 ref={title}>Transactional email for apps and AI agents.</h1>
          <div className="late">{children}</div>
        </div>
        <Scene ring={(x, y) => sky.current?.pulse(x, y)} />
      </div>
    </section>
  );
}

/** The drawing. `ring` sends a ring over the field behind it, from a point on the hero. */
function Scene({ ring }: { ring: (x: number, y: number) => void }) {
  const stage = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const tray = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLCanvasElement>(null);
  const letters = useRef<{ pulse(): void; send(n: number): void }>(null);
  const send = useRef(ring);
  const stopped = useRef(false);
  const restart = useRef<() => void>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    // Kept here, because the refs are already empty when the page is left and the last resize still arrives.
    const el = svg.current!;
    const area = stage.current!;
    const box = tray.current!;
    const earth = world.current!;
    const ball = globe(earth);
    const all = <T extends Element>(s: string) => [...el.querySelectorAll<T>(s)];
    const light = (n: Element) => n.classList.add("on");
    let wide: boolean | null = null;
    let act = 0;
    let t = 0;
    let phase: Beat | "" = "";
    let seen = true;
    let dots: SVGRectElement[] = [];
    let legs: SVGPathElement[] = [];
    let typing: (() => void) | undefined;
    const say = (text: string) => {
      const g = el.querySelector<SVGGElement>(".st")!;
      typing?.();
      typing = undefined;
      g.style.opacity = text ? "1" : "0.35";
      const line = g.querySelector("text")!;
      if (text) typing = decode(line, text);
      else line.textContent = "";
    };
    const start = (i: number) => {
      act = i;
      t = 0;
      phase = "";
      legs = [];
      for (const w of all<SVGPathElement>(".w")) {
        const on = Number(w.dataset.w) === i;
        w.classList.toggle("on", on);
        if (!on) continue;
        legs.push(w);
        w.parentNode!.append(w);
      }
      all<SVGGElement>(".c,.n,.a").forEach((c) => c.classList.toggle("on", c.dataset.a === String(i)));
      dots.forEach((d) => (d.style.opacity = "0"));
      say("");
      // Standing still, it shows the finished picture.
      if (!still() && !stopped.current) return;
      all(`.c[data-i="${i}"],.n`).forEach(light);
      say(ROUTES[i]!.landed);
    };
    const lay = () => {
      if (!area.isConnected) return;
      const now = area.clientWidth > 640;
      if (now === wide) return;
      wide = now;
      const { size, lines, nodes, figure: s, world: g } = layout(now);
      el.setAttribute("viewBox", `0 0 ${size[0]} ${size[1]}`);
      for (const [node, p] of [[box, s], [earth, g]] as const) Object.assign(node.style, { left: `${(p[0] / size[0]) * 100}%`, top: `${(p[1] / size[1]) * 100}%`, width: `${(p[2] / size[0]) * 100}%` });
      el.innerHTML = `<g>${lines.map((l, i) => l.map((d) => `<path class="w" data-w="${i}" d="${d}"/>`).join("")).join("")}</g><g class="pk">${'<rect width="6" height="6"/>'.repeat(7)}</g>${nodes}`;
      dots = all<SVGRectElement>(".pk rect");
      start(act);
    };
    const ride = (path: SVGPathElement, p: number) => {
      const n = path.getTotalLength();
      dots.forEach((d, k) => {
        const s = p * n - k * 9;
        d.style.opacity = s > 0 && s < n ? String(1 - k * 0.13) : "0";
        if (s <= 0) return;
        const q = path.getPointAtLength(s);
        d.setAttribute("x", String(Math.round(q.x / 3) * 3 - 3));
        d.setAttribute("y", String(Math.round(q.y / 3) * 3 - 3));
      });
    };
    const enter: Record<Beat, () => void> = {
      ask: () => {},
      go: () => {
        letters.current?.send(ROUTES[act]!.letters);
        say(ROUTES[act]!.asked);
      },
      card: () => {
        all(`.c[data-i="${act}"]`).forEach(light);
        say(ROUTES[act]!.took);
      },
      out: () => {},
      land: () => {
        ball.pulse();
        all(".n").forEach((n, k) => setTimeout(() => phase === "land" && light(n), k * 90));
        say(ROUTES[act]!.landed);
        const a = earth.getBoundingClientRect();
        const b = area.closest("[data-field]")!.getBoundingClientRect();
        send.current(a.left - b.left + a.width / 2, a.top - b.top + a.height / 2);
      },
      next: () => start((act + 1) % ROUTES.length),
    };
    const seenSize = new ResizeObserver(lay);
    seenSize.observe(area);
    lay();
    restart.current = () => start(act);
    const off = onView(area, (on) => {
      seen = on;
    });
    const stop = still()
      ? () => {}
      : run((_, dt) => {
          if (!seen || stopped.current) return;
          t += dt;
          const beat = BEATS.findLast((b) => t >= b[1])![0];
          if (beat !== phase) {
            phase = beat;
            enter[beat]();
            if (beat === "next") return;
          }
          if (phase === "ask") ride(legs[0]!, t / 750);
          else if (phase === "go") ride(legs[1]!, (t - 750) / 900);
          else if (phase === "out") ride(legs[2]!, (t - 2300) / 900);
          else dots.forEach((d) => (d.style.opacity = "0"));
        });
    const pick = (e: MouseEvent) => {
      const g = (e.target as Element).closest<SVGGElement>("[data-i],[data-a]");
      if (g) start(Number(g.dataset.i ?? g.dataset.a));
    };
    el.addEventListener("click", pick);
    return () => {
      el.removeEventListener("click", pick);
      seenSize.disconnect();
      off();
      stop();
      typing?.();
      ball.destroy();
    };
  }, []);

  const toggle = () => {
    stopped.current = !paused;
    setPaused(!paused);
    restart.current?.();
  };
  return (
    <div className="stage" ref={stage}>
      <svg ref={svg} className="wires" role="img" aria-label="Your app, Claude or ChatGPT asks AgentSendly to send. The email goes now, at a set time or in a batch, is checked, and lands in the inbox." />
      <div className="fig tray" ref={tray}>
        <Drawn
          onClick={() => letters.current?.send(3)}
          draw={(m, el) => {
            const f = m.letters(el, { intensity: 0.7 });
            letters.current = f.engine;
            return f;
          }}
        />
      </div>
      <canvas className="globe" ref={world} aria-hidden="true" />
      <button type="button" className="hold" aria-label={paused ? "Play the drawing" : "Pause the drawing"} onClick={toggle}>
        <Icon name={paused ? "play" : "pause"} />
      </button>
    </div>
  );
}

/** The address an agent connects to, with a copy button. */
export function CopyLine({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () =>
    void navigator.clipboard?.writeText(value).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1600);
      },
      () => {
        /* no clipboard here: the address can be selected */
      },
    );
  return (
    <div className="ins">
      <span className="lab">MCP</span>
      <code>{value}</code>
      <button type="button" className="cp" aria-label={copied ? "Copied" : "Copy the MCP address"} onClick={copy}>
        <Icon name={copied ? "check" : "copy"} />
      </button>
    </div>
  );
}
