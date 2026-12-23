import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from 'react';
import Icon, { type IconName } from '../../../components/Icon';

/** How long one play-through runs; hovering again inside it does nothing. */
const PLAY_MS = 2100;

/** Timing for one part: --d is when it starts, --dur how long it takes (see index.css). */
const at = (d: number, dur?: number, t?: number) =>
  ({ '--d': `${d}s`, ...(dur !== undefined && { '--dur': `${dur}s` }), ...(t !== undefined && { '--t': `${t}s` }) }) as CSSProperties;

/** Start of a group's spring (its own variable, so the parts inside keep their own --d). */
const pop = (p: number) => ({ '--p': `${p}s` }) as CSSProperties;

const r2 = (n: number) => Math.round(n * 100) / 100;

/** Three short rays fanning out from (x, y) in direction `dir` (degrees, 0 = right, 90 = down). */
function Sparkle({ x, y, dir, d }: { x: number; y: number; dir: number; d: number }) {
  return (
    <g>
      {[-60, 0, 60].map((o, i) => {
        const a = ((dir + o) * Math.PI) / 180;
        const r0 = 2;
        const r1 = i === 1 ? 4.8 : 4.1;
        return (
          <path
            key={o}
            className="pi-ray"
            pathLength={1}
            style={at(d + Math.abs(o) / 1000)}
            d={`M${r2(x + r0 * Math.cos(a))} ${r2(y + r0 * Math.sin(a))}L${r2(x + r1 * Math.cos(a))} ${r2(y + r1 * Math.sin(a))}`}
          />
        );
      })}
    </g>
  );
}

/* ---------- The icons (Lucide's line drawings, split into animated parts) ---------- */

const BULB = 'M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5';

/** Step 1: draws, then switches on: the filament flickers, the glass glows, rays shoot out. */
function Bulb({ glowId }: { glowId: string }) {
  return (
    <>
      <defs>
        <radialGradient id={glowId}>
          <stop offset="0" stopColor="#F4CE62" stopOpacity="0.85" />
          <stop offset="1" stopColor="#F4CE62" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle className="pi-halo" cx="12" cy="8" r="11" fill={`url(#${glowId})`} stroke="none" />
      <g className="pi-pop" style={pop(0.85)}>
        <path className="pi-body" d={`${BULB}Z`} />
        <path className="pi-glow" d={`${BULB}Z`} />
        <path className="pi-fil" pathLength={1} strokeWidth={1} d="M10.5 14v-3l.75-.9.75.9.75-.9.75.9V14" />
        <path className="pi-draw" pathLength={1} d={BULB} />
        <path className="pi-draw" pathLength={1} style={at(0.3, 0.25)} d="M9 18h6" />
        <path className="pi-draw" pathLength={1} style={at(0.42, 0.2)} d="M10 22h4" />
      </g>
      <path className="pi-ray" pathLength={1} style={at(1.05)} d="M12 .2v-2.8" />
      <path className="pi-ray" pathLength={1} style={at(1.1)} d="M17.6 2.4l1.6-1.6" />
      <path className="pi-ray" pathLength={1} style={at(1.1)} d="M6.4 2.4 4.8.8" />
      <path className="pi-ray" pathLength={1} style={at(1.15)} d="M19.8 8h1.8" />
      <path className="pi-ray" pathLength={1} style={at(1.15)} d="M4.2 8H2.4" />
    </>
  );
}

const RULER = 'M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z';

/** Step 2: ticks draw one by one, then light up green in turn as the ruler slides to measure. */
function Ruler() {
  const ticks = ['m8.5 6.5 2-2', 'm11.5 9.5 2-2', 'm14.5 12.5 2-2', 'm17.5 15.5 2-2'];
  return (
    <>
      <g className="pi-slide">
        <path className="pi-body" d={RULER} />
        <path className="pi-draw" pathLength={1} d={RULER} />
        {ticks.map((d, i) => (
          <path key={d} className="pi-tick" pathLength={1} style={at(0.45 + i * 0.08, undefined, 0.9 + i * 0.08)} d={d} />
        ))}
      </g>
      <Sparkle x={21.2} y={21.2} dir={45} d={1.3} />
    </>
  );
}

const BOARD = 'M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2';
const CLIP = 'M9 2h6a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z';

/** Step 3: the clipboard springs and a green check mark is signed off. */
function Clipboard() {
  return (
    <>
      <g className="pi-pop" style={pop(0.85)}>
        <path className="pi-body" d={`${BOARD}Z`} />
        <path className="pi-draw" pathLength={1} d={BOARD} />
        <path className="pi-body" d={CLIP} />
        <path className="pi-draw" pathLength={1} style={at(0.3, 0.3)} d={CLIP} />
        <path className="pi-redraw pi-ink" pathLength={1} style={at(0.95, 0.35)} d="m9 14 2 2 4-4" />
      </g>
      <Sparkle x={21} y={3} dir={-45} d={1.2} />
    </>
  );
}

const LAYER_TOP = 'M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z';

/** Step 4: two layers draw, the top one drops onto them and they give a little under it. */
function Layers() {
  return (
    <>
      <g className="pi-bump">
        <path className="pi-draw" pathLength={1} style={at(0, 0.45)} d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" />
        <path className="pi-draw" pathLength={1} style={at(0.15, 0.45)} d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" />
      </g>
      <g className="pi-drop">
        <path className="pi-body" d={LAYER_TOP} />
        <path className="pi-tint" d={LAYER_TOP} />
        <path d={LAYER_TOP} />
      </g>
      <Sparkle x={20.8} y={2.4} dir={-45} d={1.22} />
    </>
  );
}

const HEAD = 'm21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172V7l-2.26-2.26a6 6 0 0 0-4.202-1.756L9 2.96l.92.82A6.18 6.18 0 0 1 12 8.4V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5';
const HANDLE = 'm15 12-8.373 8.373a1 1 0 1 1-3-3L12 9';

/** Step 5: the hammer winds up, strikes, and throws a spark. */
function Hammer() {
  return (
    <>
      <g className="pi-swing">
        <path className="pi-body" d={`${HANDLE}Z`} />
        <path className="pi-body" d={`${HEAD}Z`} />
        <path className="pi-draw" pathLength={1} style={at(0.2, 0.45)} d={HANDLE} />
        <path className="pi-draw" pathLength={1} style={at(0, 0.6)} d={HEAD} />
        <path className="pi-draw" pathLength={1} style={at(0.5, 0.15)} d="m18 15 4-4" />
      </g>
      <Sparkle x={21.6} y={14.6} dir={45} d={1.24} />
    </>
  );
}

/** Step 6: the truck lurches forward, nose up, leaving speed lines behind. */
function Truck() {
  return (
    <>
      <g className="pi-drive">
        <path className="pi-body" d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h11Z" />
        <path className="pi-body" d="M14 8h3.52a1 1 0 0 1 .78.38l3.48 4.35a1 1 0 0 1 .22.62V17a1 1 0 0 1-1 1H14Z" />
        <path className="pi-draw" pathLength={1} d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2" />
        <path className="pi-draw" pathLength={1} style={at(0.2, 0.45)} d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14" />
        <path className="pi-draw" pathLength={1} style={at(0.45, 0.15)} d="M15 18H9" />
        <path className="pi-body" d="M19 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0" />
        <path className="pi-body" d="M9 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0" />
        <path className="pi-draw" pathLength={1} style={at(0.45, 0.3)} d="M19 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0" />
        <path className="pi-draw" pathLength={1} style={at(0.45, 0.3)} d="M9 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0" />
      </g>
      <path className="pi-ray" pathLength={1} style={at(0.98)} d="M1 8.5h-3.2" />
      <path className="pi-ray" pathLength={1} style={at(1.02)} d="M1 11.5h-4.2" />
      <path className="pi-ray" pathLength={1} style={at(1.06)} d="M1 14.5h-3.2" />
    </>
  );
}

const BOX = 'M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z';

/** Closing card: a sample drops into the box, the box bounces and the tape seals it. */
function Box() {
  return (
    <>
      <path className="pi-fall" d="M12 -2.6l1.6 1.6-1.6 1.6-1.6-1.6z" stroke="none" />
      <g className="pi-pop" style={pop(1.22)}>
        <path className="pi-draw" pathLength={1} style={at(0, 0.6)} d={BOX} />
        <path className="pi-draw" pathLength={1} style={at(0.3, 0.35)} d="m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7" />
        <path className="pi-draw" pathLength={1} style={at(0.5, 0.2)} d="M12 22V12" />
        <path className="pi-redraw" pathLength={1} style={at(1.3, 0.3)} d="m7.5 4.27 9 5.15" />
      </g>
      <Sparkle x={20.8} y={2.4} dir={-45} d={1.4} />
    </>
  );
}

const ENVELOPE = 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z';

/** Contact: a letter drops into the envelope (like a file into a folder), the flap seals it. */
function Mail() {
  return (
    <>
      <g className="pi-letter">
        <path className="pi-paper" d="M6 5h12v9H6z" />
        <path className="pi-warm-line" d="M8.5 8h7M8.5 10.5h4.5" />
      </g>
      <g className="pi-pop" style={pop(1.35)}>
        <path className="pi-body" d={ENVELOPE} />
        <path className="pi-draw" pathLength={1} d={ENVELOPE} />
        <path className="pi-redraw" pathLength={1} style={at(1.3, 0.3)} d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
      </g>
      <Sparkle x={21.6} y={3.2} dir={-45} d={1.5} />
    </>
  );
}

/** Book a presentation: the days pop in one by one, then one gets booked. */
function Calendar() {
  const days = ['M8 14h.01', 'M12 14h.01', 'M16 14h.01', 'M8 18h.01', 'M12 18h.01'];
  return (
    <>
      <g className="pi-pop" style={pop(1.25)}>
        <path className="pi-body" d="M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
        <path className="pi-draw" pathLength={1} d="M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
        <path className="pi-draw" pathLength={1} style={at(0.3, 0.25)} d="M3 10h18" />
        <path className="pi-draw" pathLength={1} style={at(0.4, 0.15)} d="M8 2v4" />
        <path className="pi-draw" pathLength={1} style={at(0.48, 0.15)} d="M16 2v4" />
        {days.map((d, i) => (
          <path key={d} className="pi-dot" style={at(0.85 + i * 0.06)} d={d} />
        ))}
        <circle className="pi-mark" cx="16" cy="18" r="1.7" stroke="none" style={at(1.2)} />
      </g>
      <Sparkle x={21.6} y={3.2} dir={-45} d={1.35} />
    </>
  );
}

const ANIMATED: Partial<Record<IconName, (glowId: string) => ReactNode>> = {
  mail: () => <Mail />,
  calendar: () => <Calendar />,
  lightbulb: (glowId) => <Bulb glowId={glowId} />,
  ruler: () => <Ruler />,
  'clipboard-check': () => <Clipboard />,
  layers: () => <Layers />,
  hammer: () => <Hammer />,
  truck: () => <Truck />,
  package: () => <Box />,
};

/**
 * A step icon that animates like a small motion graphic. The first time its
 * card scrolls into view (sideways too) it draws itself and then does its
 * action; hovering the card after that repeats only the action. The resting
 * frame is the finished icon, so anything that never plays (or asks for less
 * motion) still shows the right picture.
 * Icons without an animation fall back to the plain line icon.
 */
export default function StepIcon({ name, className = '' }: { name: IconName; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const glowId = `pi-halo-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;

  useEffect(() => {
    const svg = ref.current;
    if (!svg) return;
    let last = -Infinity;
    let drawn = false;
    const play = () => {
      const now = performance.now();
      if (now - last < PLAY_MS) return;
      last = now;
      svg.classList.remove('is-play', 'is-relight');
      void svg.getBoundingClientRect(); // restart the CSS animations
      svg.classList.add(drawn ? 'is-relight' : 'is-play');
      drawn = true;
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          play();
          io.disconnect();
        }
      },
      { threshold: 0.9 },
    );
    io.observe(svg);
    const card = svg.closest('li');
    card?.addEventListener('mouseenter', play);
    return () => {
      io.disconnect();
      card?.removeEventListener('mouseenter', play);
    };
  }, []);

  const art = ANIMATED[name];
  if (!art) {
    return <Icon name={name} className={className} strokeWidth={1.3} aria-hidden="true" />;
  }

  return (
    <svg
      ref={ref}
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.3}
      strokeLinecap="round"
      strokeLinejoin="round"
      overflow="visible"
      aria-hidden="true"
      focusable="false"
      className={`picon picon-${name} inline-block shrink-0 ${className}`}
    >
      {art(glowId)}
    </svg>
  );
}
