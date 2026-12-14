import { useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import type { CandyColorKey } from "./lib/awards";

export const CLAY = {
  cream: "#FFF6E9",
  ink: "#2B2135",
  inkMuted: "rgba(43, 33, 53, 0.65)",
  green: "#0E7C5B",
  mint: "#B9F0D6",
  coral: "#FF6B4A",
  coralSoft: "#FF9E8A",
  butter: "#FFD166",
  sky: "#8ED8FF",
  lilac: "#C9B8FF",
  peach: "#FFB59E",
  white: "#FFFFFF",
} as const;

export const CARD_LAYER_SHADOWS: Record<CandyColorKey, string> = {
  mint: CLAY.green,
  butter: CLAY.coral,
  sky: CLAY.lilac,
  peach: CLAY.butter,
  lilac: CLAY.sky,
  coralSoft: CLAY.mint,
};

export type PanelFill = "white" | "mint" | "coralSoft" | "cream" | "butter";

const PANEL_BG_CLASS: Record<PanelFill, string> = {
  white: "bg-[var(--clay-white)]",
  mint: "bg-[var(--clay-mint)]",
  coralSoft: "bg-[var(--clay-coral-soft)]",
  cream: "bg-[var(--clay-cream)]",
  butter: "bg-[var(--clay-butter)]",
};

interface ClayPanelProps {
  children: ReactNode;
  tailSide?: "left" | "right";
  fill?: PanelFill;
  tape?: "none" | "left" | "right" | "both";
  className?: string;
}

export function ClayPanel({
  children,
  tailSide = "left",
  fill = "white",
  tape = "none",
  className = "",
}: ClayPanelProps) {
  const cornerClass = tailSide === "left" ? "clay-bubble-left" : "clay-bubble-right";

  return (
    <div
      className={`clay-panel relative ${cornerClass} ${PANEL_BG_CLASS[fill]} text-[var(--clay-ink)] ${className}`}
    >
      {tape === "left" || tape === "both" ? (
        <span
          aria-hidden="true"
          className="clay-tape pointer-events-none absolute -top-3 left-6 z-10 h-5 w-16 -rotate-6 rounded-sm bg-[var(--clay-butter)]/90"
        />
      ) : null}
      {tape === "right" || tape === "both" ? (
        <span
          aria-hidden="true"
          className="clay-tape pointer-events-none absolute -top-3 right-6 z-10 h-5 w-16 rotate-6 rounded-sm bg-[var(--clay-mint)]/90"
        />
      ) : null}
      {children}
    </div>
  );
}

export type ClayButtonVariant = "green" | "coral" | "white" | "butter";

const BUTTON_VARIANT_CLASS: Record<ClayButtonVariant, string> = {
  green: "bg-[var(--clay-green)] text-[var(--clay-white)]",
  coral: "bg-[var(--clay-coral)] text-[var(--clay-ink)]",
  white: "bg-[var(--clay-white)] text-[var(--clay-ink)]",
  butter: "bg-[var(--clay-butter)] text-[var(--clay-ink)]",
};

interface ClayButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ClayButtonVariant;
  children: ReactNode;
}

export function ClayButton({
  variant = "white",
  className = "",
  type = "button",
  children,
  ...rest
}: ClayButtonProps) {
  return (
    <button
      type={type}
      className={`clay-button inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-extrabold focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[var(--clay-ink)] disabled:cursor-not-allowed disabled:opacity-60 ${BUTTON_VARIANT_CLASS[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

export type StickerTint = "white" | "cream" | "mint" | "butter" | "sky" | "peach" | "coralSoft";

const STICKER_BG: Record<StickerTint, string> = {
  white: "bg-[var(--clay-white)]",
  cream: "bg-[var(--clay-cream)]",
  mint: "bg-[var(--clay-mint)]",
  butter: "bg-[var(--clay-butter)]",
  sky: "bg-[var(--clay-sky)]",
  peach: "bg-[var(--clay-peach)]",
  coralSoft: "bg-[var(--clay-coral-soft)]",
};

interface StickerBadgeProps {
  children: ReactNode;
  tint?: StickerTint;
  rotateClass?: string;
  className?: string;
}

export function StickerBadge({
  children,
  tint = "white",
  rotateClass = "",
  className = "",
}: StickerBadgeProps) {
  return (
    <span
      className={`clay-chip inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold text-[var(--clay-ink)] ${STICKER_BG[tint]} ${rotateClass} ${className}`}
    >
      {children}
    </span>
  );
}

export type StatTint = "mint" | "butter" | "sky" | "peach";

const STAT_BG: Record<StatTint, string> = {
  mint: "bg-[var(--clay-mint)]",
  butter: "bg-[var(--clay-butter)]",
  sky: "bg-[var(--clay-sky)]",
  peach: "bg-[var(--clay-peach)]",
};

interface StatTileProps {
  labelBn: string;
  captionEn: string;
  value: string | number;
  subline?: string;
  tint: StatTint;
  compactValue?: boolean;
}

export function StatTile({
  labelBn,
  captionEn,
  value,
  subline,
  tint,
  compactValue = false,
}: StatTileProps) {
  return (
    <div
      className={`flex flex-col justify-between rounded-[20px_20px_20px_8px] border-2 border-[var(--clay-ink)] p-3.5 shadow-[4px_4px_0_var(--clay-ink)] ${STAT_BG[tint]}`}
    >
      <p className="text-xs font-extrabold text-[var(--clay-ink)]">{labelBn}</p>
      <p
        className={`mt-1.5 font-black text-[var(--clay-ink)] tabular-nums ${
          compactValue ? "text-base leading-snug sm:text-lg" : "text-2xl leading-none sm:text-3xl"
        }`}
      >
        {value}
      </p>
      {subline ? (
        <p className="mt-1 text-xs font-extrabold text-[var(--clay-ink)]">{subline}</p>
      ) : null}
      <p className="mt-1 text-[11px] font-extrabold uppercase tracking-wider text-[var(--clay-ink-muted)]">
        {captionEn}
      </p>
    </div>
  );
}

export function BubbleHighlight({ children }: { children: ReactNode }) {
  return (
    <span className="relative mx-1 inline-block align-baseline">
      <span className="relative z-10 inline-block rounded-[20px_20px_20px_6px] border-[3px] border-[var(--clay-ink)] bg-[var(--clay-coral)] px-3.5 py-0.5 text-[var(--clay-ink)] shadow-[4px_4px_0_var(--clay-ink)]">
        {children}
      </span>
      <svg
        aria-hidden="true"
        viewBox="0 0 20 14"
        className="pointer-events-none absolute -bottom-2.5 left-3 z-20 h-3.5 w-5"
      >
        <path d="M2 0 L16 0 L5 12 Z" fill={CLAY.coral} />
        <path
          d="M2 0 L5 12 L16 0"
          fill="none"
          stroke={CLAY.ink}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function ToastBanner({ message }: { message: string | null }) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-5 left-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2"
    >
      <div className="relative flex items-center justify-center gap-2.5 rounded-[22px_22px_22px_8px] border-[3px] border-[var(--clay-ink)] bg-[var(--clay-ink)] px-4 py-3 text-center text-sm font-extrabold text-[var(--clay-white)] shadow-[5px_5px_0_var(--clay-butter)]">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--clay-mint)] text-[var(--clay-ink)]">
          <UiIcon name="check" className="h-3.5 w-3.5" />
        </span>
        <span>{message}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 20 12"
          className="absolute -bottom-3 left-1/2 h-3 w-5 -translate-x-1/2"
        >
          <path d="M0 0 L20 0 L10 11 Z" fill={CLAY.ink} />
        </svg>
      </div>
    </div>
  );
}

export type UiIconName =
  | "lock"
  | "sparkles"
  | "android"
  | "apple"
  | "chart"
  | "trophy"
  | "eye"
  | "eyeOff"
  | "refresh"
  | "download"
  | "share"
  | "upload"
  | "alert"
  | "check"
  | "arrowLeft"
  | "arrowRight"
  | "bubble"
  | "party"
  | "help"
  | "close";

export function UiIcon({
  name,
  className = "h-4 w-4",
}: {
  name: UiIconName;
  className?: string;
}) {
  const common = {
    "aria-hidden": true as const,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className,
  };

  switch (name) {
    case "lock":
      return (
        <svg {...common}>
          <rect x="5" y="11" width="14" height="10" rx="3" />
          <path d="M8 11V7a4 4 0 0 1 8 0v4" />
        </svg>
      );
    case "sparkles":
    case "party":
      return (
        <svg {...common}>
          <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z" />
          <path d="M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16z" />
        </svg>
      );
    case "android":
      return (
        <svg {...common}>
          <rect x="6" y="3" width="12" height="18" rx="3" />
          <path d="M10 17h4" />
          <circle cx="12" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case "apple":
      return (
        <svg {...common}>
          <rect x="6" y="2.5" width="12" height="19" rx="3.5" />
          <path d="M10.5 5.5h3" />
          <path d="M10 18.5h4" />
        </svg>
      );
    case "chart":
      return (
        <svg {...common}>
          <path d="M4 20h16" />
          <rect x="6" y="12" width="3" height="8" rx="1" />
          <rect x="11" y="7" width="3" height="13" rx="1" />
          <rect x="16" y="4" width="3" height="16" rx="1" />
        </svg>
      );
    case "trophy":
      return (
        <svg {...common}>
          <path d="M7 4h10v5a5 5 0 0 1-10 0V4z" />
          <path d="M7 6H4v2a3 3 0 0 0 3 3" />
          <path d="M17 6h3v2a3 3 0 0 1-3 3" />
          <path d="M12 14v5" />
          <path d="M8 20h8" />
        </svg>
      );
    case "eye":
      return (
        <svg {...common}>
          <path d="M2 12s3.8-6 10-6 10 6 10 6-3.8 6-10 6-10-6-10-6z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case "eyeOff":
      return (
        <svg {...common}>
          <path d="M3 3l18 18" />
          <path d="M10.6 6.2A10.7 10.7 0 0 1 12 6c6.2 0 10 6 10 6a17.4 17.4 0 0 1-3.3 4.1" />
          <path d="M6.5 6.5A17.7 17.7 0 0 0 2 12s3.8 6 10 6c1.5 0 2.8-.3 4-.8" />
        </svg>
      );
    case "refresh":
      return (
        <svg {...common}>
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5" />
        </svg>
      );
    case "download":
      return (
        <svg {...common}>
          <path d="M12 4v11" />
          <path d="M7.5 11.5L12 16l4.5-4.5" />
          <path d="M5 19h14" />
        </svg>
      );
    case "share":
      return (
        <svg {...common}>
          <circle cx="18" cy="5" r="2.5" />
          <circle cx="6" cy="12" r="2.5" />
          <circle cx="18" cy="19" r="2.5" />
          <path d="M8.3 10.9l7.4-4.3" />
          <path d="M8.3 13.1l7.4 4.3" />
        </svg>
      );
    case "upload":
      return (
        <svg {...common}>
          <path d="M12 16V4" />
          <path d="M7.5 8.5L12 4l4.5 4.5" />
          <path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" />
        </svg>
      );
    case "alert":
      return (
        <svg {...common}>
          <path d="M12 3L2.5 19.5h19L12 3z" />
          <path d="M12 9.5v4.5" />
          <circle cx="12" cy="16.8" r="1" fill="currentColor" stroke="none" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <path d="M5 13l4 4L19 7" />
        </svg>
      );
    case "arrowLeft":
      return (
        <svg {...common}>
          <path d="M15 5l-7 7 7 7" />
        </svg>
      );
    case "arrowRight":
      return (
        <svg {...common}>
          <path d="M9 5l7 7-7 7" />
        </svg>
      );
    case "bubble":
      return (
        <svg {...common}>
          <path d="M12 4c5 0 9 3.4 9 7.6s-4 7.6-9 7.6c-1.4 0-2.7-.3-3.9-.8L4 20l1.2-3.4A7.1 7.1 0 0 1 3 11.6C3 7.4 7 4 12 4z" />
        </svg>
      );
    case "help":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M9.5 9.3a2.7 2.7 0 0 1 5.1.9c0 1.8-2.6 2.1-2.6 3.8" />
          <circle cx="12" cy="17" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      );
    case "close":
      return (
        <svg {...common}>
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      );
  }
}

export type MascotMood = "happy" | "excited" | "typing" | "calm";

interface AddaMascotProps {
  mood?: MascotMood;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function AddaMascot({ mood = "happy", size = "md", className = "" }: AddaMascotProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pupilOffset, setPupilOffset] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (reduced || coarse || mood === "calm") return;

    const handleMove = (e: MouseEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const maxPull = 2.2;
      const factor = Math.min(1, dist / 140);
      setPupilOffset({
        x: (dx / dist) * maxPull * factor,
        y: (dy / dist) * maxPull * factor,
      });
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMove);
  }, [mood]);

  const sizeClass =
    size === "sm" ? "h-14 w-14" : size === "lg" ? "h-24 w-24 sm:h-28 sm:w-28" : "h-20 w-20";
  const dotAnimClass =
    mood === "excited" || mood === "typing" ? "adda-typing-dot-fast" : "adda-typing-dot";
  const floatClass = mood === "calm" ? "" : "animate-adda-float";

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${sizeClass} ${floatClass} ${className}`}
    >
      <svg viewBox="0 0 110 110" className="h-full w-full overflow-visible">
        {/* Tiny coral party hat with butter pom-pom */}
        <g transform="translate(55, 19) rotate(-10)">
          <path
            d="M-12 6 L0 -16 L12 6 Z"
            fill={CLAY.coral}
            stroke={CLAY.ink}
            strokeWidth="3.2"
            strokeLinejoin="round"
          />
          <line x1="-6" y1="-3" x2="7" y2="-1" stroke={CLAY.butter} strokeWidth="2.6" />
          <circle
            cx="0"
            cy="-18"
            r="4.5"
            fill={CLAY.butter}
            stroke={CLAY.ink}
            strokeWidth="2.5"
          />
        </g>

        {/* Small waving arms */}
        <path
          d={mood === "calm" ? "M18 58 Q10 66 15 73" : "M18 56 Q7 48 11 39"}
          fill="none"
          stroke={CLAY.ink}
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <circle
          cx={mood === "calm" ? 15 : 11}
          cy={mood === "calm" ? 73 : 39}
          r="4.5"
          fill={CLAY.mint}
          stroke={CLAY.ink}
          strokeWidth="2.8"
        />
        <path
          d={mood === "calm" ? "M92 58 Q100 66 95 73" : "M92 56 Q103 48 99 39"}
          fill="none"
          stroke={CLAY.ink}
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <circle
          cx={mood === "calm" ? 95 : 99}
          cy={mood === "calm" ? 73 : 39}
          r="4.5"
          fill={CLAY.mint}
          stroke={CLAY.ink}
          strokeWidth="2.8"
        />

        {/* Hard ink drop shadow behind bubble */}
        <path
          d="M59 24c22 0 38 14.5 38 34s-16 34-38 34c-6.3 0-12.2-1.2-17.4-3.4L24 97l5.8-14.6C23.5 76.2 21 67.6 21 58c0-19.5 16-34 38-34z"
          fill={CLAY.ink}
        />

        {/* Round green chat-bubble body with bottom-left tail */}
        <path
          d="M55 20c22 0 38 14.5 38 34s-16 34-38 34c-6.3 0-12.2-1.2-17.4-3.4L20 93l5.8-14.6C19.5 72.2 17 63.6 17 54c0-19.5 16-34 38-34z"
          fill={CLAY.green}
          stroke={CLAY.ink}
          strokeWidth="3.5"
          strokeLinejoin="round"
        />

        {/* Expressive eyes following cursor */}
        <circle cx="42" cy="46" r="7.2" fill={CLAY.white} stroke={CLAY.ink} strokeWidth="2.4" />
        <circle cx="68" cy="46" r="7.2" fill={CLAY.white} stroke={CLAY.ink} strokeWidth="2.4" />
        <circle
          cx={42 + pupilOffset.x}
          cy={46 + pupilOffset.y}
          r="3.2"
          fill={CLAY.ink}
        />
        <circle
          cx={68 + pupilOffset.x}
          cy={46 + pupilOffset.y}
          r="3.2"
          fill={CLAY.ink}
        />

        {/* Soft cheek dots */}
        <circle cx="32" cy="54" r="3" fill={CLAY.coralSoft} opacity="0.9" />
        <circle cx="78" cy="54" r="3" fill={CLAY.coralSoft} opacity="0.9" />

        {/* Three white typing dots */}
        <g>
          <circle
            cx="42"
            cy="67"
            r="3.6"
            fill={CLAY.white}
            className={mood === "calm" ? "" : dotAnimClass}
            style={{ animationDelay: "0ms" }}
          />
          <circle
            cx="55"
            cy="67"
            r="3.6"
            fill={CLAY.white}
            className={mood === "calm" ? "" : dotAnimClass}
            style={{ animationDelay: "140ms" }}
          />
          <circle
            cx="68"
            cy="67"
            r="3.6"
            fill={CLAY.white}
            className={mood === "calm" ? "" : dotAnimClass}
            style={{ animationDelay: "280ms" }}
          />
        </g>
      </svg>
    </div>
  );
}

/**
 * Chunky outlined clay SVG props inside a white circle for all 27 award categories.
 * Safe for both on-screen rendering and html-to-image PNG export (explicit hex colors only).
 */
export function AwardPropIcon({
  awardId,
  size = 64,
}: {
  awardId: string;
  size?: number;
}) {
  const stroke = CLAY.ink;

  const renderGlyph = () => {
    switch (awardId) {
      case "message-king":
        return (
          <g>
            <path
              d="M14 40L17 22L26 30L32 18L38 30L47 22L50 40Z"
              fill={CLAY.butter}
              stroke={stroke}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <rect
              x="14"
              y="40"
              width="36"
              height="6"
              rx="2.5"
              fill={CLAY.coral}
              stroke={stroke}
              strokeWidth="2.6"
            />
          </g>
        );
      case "night-owl":
        return (
          <g>
            <path
              d="M38 16a15 15 0 1 0 11 25.2A12.5 12.5 0 0 1 38 16z"
              fill={CLAY.butter}
              stroke={stroke}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path
              d="M44 18l1.6 3.5 3.5 1.5-3.5 1.5L44 28l-1.6-3.5L39 23l3.4-1.5z"
              fill={CLAY.coral}
              stroke={stroke}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </g>
        );
      case "meme-king":
        return (
          <g>
            <rect
              x="14"
              y="16"
              width="36"
              height="32"
              rx="6"
              fill={CLAY.butter}
              stroke={stroke}
              strokeWidth="2.8"
            />
            <circle cx="25" cy="28" r="2.2" fill={stroke} />
            <circle cx="39" cy="28" r="2.2" fill={stroke} />
            <path
              d="M23 35c2.2 4 15.8 4 18 0"
              fill="none"
              stroke={stroke}
              strokeWidth="2.8"
              strokeLinecap="round"
            />
          </g>
        );
      case "ghost-member":
        return (
          <g>
            <path
              d="M18 44V29a14 14 0 0 1 28 0v15l-4.5-3.5L37 44l-5-3.5L27 44l-4.5-3.5L18 44z"
              fill={CLAY.sky}
              stroke={stroke}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <circle cx="27" cy="28" r="2.5" fill={stroke} />
            <circle cx="37" cy="28" r="2.5" fill={stroke} />
            <ellipse cx="32" cy="34" rx="2.5" ry="2" fill={CLAY.coral} />
          </g>
        );
      case "essay-writer":
        return (
          <g>
            <rect
              x="18"
              y="14"
              width="28"
              height="36"
              rx="5"
              fill={CLAY.mint}
              stroke={stroke}
              strokeWidth="2.8"
            />
            <path d="M24 23h16M24 30h16M24 37h11" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
            <path
              d="M40 36l8-8 3 3-8 8-4 1z"
              fill={CLAY.coral}
              stroke={stroke}
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          </g>
        );
      case "question-master":
        return (
          <g>
            <path
              d="M14 28c0-8.2 8-14 18-14s18 5.8 18 14-8 14-18 14c-2.8 0-5.4-.5-7.7-1.4L17 45l2.2-5.6C15.9 36.4 14 32.4 14 28z"
              fill={CLAY.sky}
              stroke={stroke}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path
              d="M27 24.5a5 5 0 0 1 9.6 1.8c0 3-4.6 3.5-4.6 6.2"
              fill="none"
              stroke={stroke}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <circle cx="32" cy="37" r="2" fill={stroke} />
          </g>
        );
      case "laugh-machine":
        return (
          <g>
            <circle cx="32" cy="32" r="17" fill={CLAY.butter} stroke={stroke} strokeWidth="2.8" />
            <path d="M22 27l5-3M42 27l-5-3" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
            <path
              d="M23 34h18c0 6-4 10-9 10s-9-4-9-10z"
              fill={CLAY.coral}
              stroke={stroke}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
          </g>
        );
      case "link-sharer":
        return (
          <g transform="rotate(-35 32 32)">
            <rect
              x="13"
              y="25"
              width="20"
              height="14"
              rx="7"
              fill={CLAY.sky}
              stroke={stroke}
              strokeWidth="2.8"
            />
            <rect
              x="31"
              y="25"
              width="20"
              height="14"
              rx="7"
              fill={CLAY.mint}
              stroke={stroke}
              strokeWidth="2.8"
            />
            <line x1="26" y1="32" x2="38" y2="32" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
          </g>
        );
      case "early-bird":
        return (
          <g>
            <path
              d="M14 40h36"
              stroke={stroke}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <path
              d="M20 40a12 12 0 0 1 24 0Z"
              fill={CLAY.butter}
              stroke={stroke}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path
              d="M32 16v5M19 23l3.5 3.5M45 23l-3.5 3.5"
              stroke={CLAY.coral}
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
        );
      case "fastest-replier":
        return (
          <path
            d="M35 13L18 34h12l-3 17 19-23H34l1-15z"
            fill={CLAY.butter}
            stroke={stroke}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        );
      case "conversation-starter":
        return (
          <g>
            <path
              d="M17 31l22-11v24L17 33z"
              fill={CLAY.coral}
              stroke={stroke}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path
              d="M23 36l3 11h5l-2-10"
              fill={CLAY.butter}
              stroke={stroke}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path d="M44 26l4-2M45 32h5M44 38l4 2" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
          </g>
        );
      case "last-word":
        return (
          <g>
            <line x1="20" y1="15" x2="20" y2="49" stroke={stroke} strokeWidth="3.2" strokeLinecap="round" />
            <path
              d="M20 16h26l-4 9 4 9H20z"
              fill={CLAY.mint}
              stroke={stroke}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <rect x="24" y="19" width="6" height="6" fill={stroke} />
            <rect x="30" y="25" width="6" height="6" fill={stroke} />
          </g>
        );
      case "emoji-pagol":
        return (
          <g>
            <circle cx="32" cy="32" r="17" fill={CLAY.peach} stroke={stroke} strokeWidth="2.8" />
            <path
              d="M22 25c0-2 2.5-3 4-1 1.5-2 4-1 4 1 0 2.5-4 5-4 5s-4-2.5-4-5z"
              fill={CLAY.coral}
              stroke={stroke}
              strokeWidth="1.8"
            />
            <path
              d="M34 25c0-2 2.5-3 4-1 1.5-2 4-1 4 1 0 2.5-4 5-4 5s-4-2.5-4-5z"
              fill={CLAY.coral}
              stroke={stroke}
              strokeWidth="1.8"
            />
            <path d="M24 37c2.5 4 13.5 4 16 0" fill="none" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
          </g>
        );
      case "double-texter":
        return (
          <g>
            <rect x="14" y="16" width="26" height="16" rx="7" fill={CLAY.sky} stroke={stroke} strokeWidth="2.6" />
            <rect x="24" y="30" width="26" height="16" rx="7" fill={CLAY.mint} stroke={stroke} strokeWidth="2.6" />
            <circle cx="31" cy="38" r="2" fill={stroke} />
            <circle cx="37" cy="38" r="2" fill={stroke} />
            <circle cx="43" cy="38" r="2" fill={stroke} />
          </g>
        );
      case "hmm-ok-master":
        return (
          <g>
            <rect x="14" y="20" width="36" height="24" rx="10" fill={CLAY.lilac} stroke={stroke} strokeWidth="2.8" />
            <text
              x="32"
              y="36"
              textAnchor="middle"
              fontSize="14"
              fontWeight="900"
              fill={stroke}
            >
              OK
            </text>
          </g>
        );
      case "caps-shouter":
        return (
          <g>
            <rect x="15" y="17" width="34" height="30" rx="8" fill={CLAY.coral} stroke={stroke} strokeWidth="2.8" />
            <text
              x="32"
              y="38"
              textAnchor="middle"
              fontSize="17"
              fontWeight="900"
              fill={CLAY.white}
              stroke={stroke}
              strokeWidth="1"
            >
              AA!
            </text>
          </g>
        );
      case "streak-master":
        return (
          <path
            d="M34 13c2 7-4 10-4 15 0 2.5 1.8 4 3.8 4 2.5 0 4.2-2.2 4.2-5 5 3.6 8 9.2 8 14.5A14 14 0 0 1 18 41.5c0-8.2 5.4-14.5 10-18.5-0.4 3.5 1.5 5 3.2 5C34 28 33 20 34 13z"
            fill={CLAY.coral}
            stroke={stroke}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        );
      case "comeback-king":
        return (
          <g>
            <path
              d="M32 13c7 5 10 13 10 21l-10 4-10-4c0-8 3-16 10-21z"
              fill={CLAY.sky}
              stroke={stroke}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <circle cx="32" cy="27" r="4" fill={CLAY.butter} stroke={stroke} strokeWidth="2.4" />
            <path
              d="M27 38l-5 6M37 38l5 6M32 39v9"
              stroke={CLAY.coral}
              strokeWidth="3"
              strokeLinecap="round"
            />
          </g>
        );
      case "midnight-philosopher":
        return (
          <g>
            <circle cx="32" cy="30" r="14" fill={CLAY.lilac} stroke={stroke} strokeWidth="2.8" />
            <path d="M25 28h14M27 34h10" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="22" cy="46" r="3" fill={CLAY.butter} stroke={stroke} strokeWidth="2.2" />
            <circle cx="17" cy="50" r="2" fill={CLAY.butter} stroke={stroke} strokeWidth="1.8" />
          </g>
        );
      case "chai-planner":
        return (
          <g>
            <path
              d="M17 28h24v11a9 9 0 0 1-9 9h-6a9 9 0 0 1-9-9V28z"
              fill={CLAY.peach}
              stroke={stroke}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <path d="M41 30h4a4 4 0 0 1 0 8h-4" fill="none" stroke={stroke} strokeWidth="2.8" />
            <path d="M24 22c0-3 2-4 2-6M32 22c0-3 2-4 2-6" stroke={stroke} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );
      case "foodie":
        return (
          <g>
            <path d="M16 28a16 11 0 0 1 32 0Z" fill={CLAY.butter} stroke={stroke} strokeWidth="2.8" />
            <rect x="15" y="31" width="34" height="6" rx="3" fill={CLAY.coral} stroke={stroke} strokeWidth="2.6" />
            <path d="M17 40h30v3a4 4 0 0 1-4 4H21a4 4 0 0 1-4-4v-3z" fill={CLAY.peach} stroke={stroke} strokeWidth="2.8" />
          </g>
        );
      case "sports-pagol":
        return (
          <g>
            <circle cx="32" cy="32" r="17" fill={CLAY.mint} stroke={stroke} strokeWidth="2.8" />
            <polygon points="32,23 39,28 36,36 28,36 25,28" fill={stroke} />
            <path d="M32 15v8M47 26l-8 2M42 45l-6-9M22 45l6-9M17 26l8 2" stroke={stroke} strokeWidth="2.4" />
          </g>
        );
      case "gamer":
        return (
          <g>
            <rect x="13" y="22" width="38" height="21" rx="10" fill={CLAY.lilac} stroke={stroke} strokeWidth="2.8" />
            <path d="M22 29v7M18.5 32.5h7" stroke={stroke} strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="40" cy="30" r="2.3" fill={CLAY.coral} stroke={stroke} strokeWidth="1.6" />
            <circle cx="44" cy="34" r="2.3" fill={CLAY.butter} stroke={stroke} strokeWidth="1.6" />
          </g>
        );
      case "movie-pagol":
        return (
          <g>
            <rect x="15" y="25" width="34" height="22" rx="4" fill={CLAY.sky} stroke={stroke} strokeWidth="2.8" />
            <path d="M15 25l32-7 2 7H15z" fill={CLAY.butter} stroke={stroke} strokeWidth="2.8" strokeLinejoin="round" />
            <polygon points="28,31 28,41 38,36" fill={CLAY.coral} stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          </g>
        );
      case "exam-alarm":
        return (
          <g>
            <circle cx="32" cy="34" r="14" fill={CLAY.coralSoft} stroke={stroke} strokeWidth="2.8" />
            <path d="M18 19l5-4M46 19l-5-4" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
            <path d="M32 26v8l5 3" fill="none" stroke={stroke} strokeWidth="2.8" strokeLinecap="round" />
          </g>
        );
      case "birthday-wisher":
        return (
          <g>
            <rect x="17" y="30" width="30" height="17" rx="4" fill={CLAY.peach} stroke={stroke} strokeWidth="2.8" />
            <path d="M17 36c3 2 6 2 8 0s5-2 7 0 5 2 7 0 5-2 8 0" fill="none" stroke={stroke} strokeWidth="2.4" />
            <rect x="30" y="20" width="4" height="10" fill={CLAY.sky} stroke={stroke} strokeWidth="2.2" />
            <path d="M32 13c2 2.5 2.5 4.5 0 6.5-2.5-2-2-4 0-6.5z" fill={CLAY.butter} stroke={stroke} strokeWidth="1.8" />
          </g>
        );
      case "sorry-master":
        return (
          <g>
            <path
              d="M32 47S15 36.5 15 25.5A8.5 8.5 0 0 1 32 22a8.5 8.5 0 0 1 17 3.5C49 36.5 32 47 32 47z"
              fill={CLAY.coralSoft}
              stroke={stroke}
              strokeWidth="2.8"
              strokeLinejoin="round"
            />
            <rect
              x="24"
              y="28"
              width="16"
              height="6"
              rx="2"
              transform="rotate(-25 32 31)"
              fill={CLAY.butter}
              stroke={stroke}
              strokeWidth="2.2"
            />
          </g>
        );
      case "motivator":
        return (
          <g>
            <circle cx="32" cy="27" r="12" fill={CLAY.butter} stroke={stroke} strokeWidth="2.8" />
            <path
              d="M26 38l-2 11 8-4 8 4-2-11"
              fill={CLAY.coral}
              stroke={stroke}
              strokeWidth="2.6"
              strokeLinejoin="round"
            />
            <path
              d="M32 21l2 4 4.5.6-3.2 3.2.8 4.4-4.1-2.1-4.1 2.1.8-4.4-3.2-3.2 4.5-.6z"
              fill={CLAY.white}
              stroke={stroke}
              strokeWidth="1.8"
            />
          </g>
        );
      default:
        return (
          <path
            d="M32 15l4.8 9.8 10.8 1.6-7.8 7.6 1.8 10.8L32 39.7l-9.6 5.1 1.8-10.8-7.8-7.6 10.8-1.6z"
            fill={CLAY.butter}
            stroke={stroke}
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
        );
    }
  };

  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: "9999px",
        backgroundColor: CLAY.white,
        border: `3px solid ${CLAY.ink}`,
        boxShadow: `3px 3px 0 ${CLAY.ink}`,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 64 64" style={{ width: "80%", height: "80%" }}>
        {renderGlyph()}
      </svg>
    </div>
  );
}

/**
 * Illustrated mini phone/file diagrams for the step-by-step WhatsApp export & extract guide.
 */
export function ExportStepIllustration({
  platform,
  step,
}: {
  platform: "android" | "ios";
  step: 1 | 2 | 3 | 4;
}) {
  return (
    <div
      aria-hidden="true"
      className="flex h-36 w-full items-center justify-center overflow-hidden rounded-2xl border-2 border-[var(--clay-ink)] bg-[var(--clay-cream)] p-2 shadow-[3px_3px_0_var(--clay-ink)]"
    >
      {step === 1 && platform === "android" ? (
        <svg viewBox="0 0 220 124" className="h-full w-full">
          {/* Phone shell */}
          <rect x="34" y="6" width="152" height="112" rx="14" fill={CLAY.white} stroke={CLAY.ink} strokeWidth="3" />
          {/* WhatsApp green top bar */}
          <path d="M35.5 20a12.5 12.5 0 0 1 12.5-12.5h124A12.5 12.5 0 0 1 184.5 20v14h-149V20z" fill={CLAY.green} stroke={CLAY.ink} strokeWidth="2.5" />
          <circle cx="52" cy="21" r="6" fill={CLAY.mint} stroke={CLAY.ink} strokeWidth="1.8" />
          <text x="64" y="25" fontSize="10" fontWeight="900" fill={CLAY.white}>Adda Group</text>
          {/* 3-dot icon highlighted */}
          <circle cx="171" cy="21" r="10" fill={CLAY.coral} stroke={CLAY.ink} strokeWidth="2" />
          <circle cx="171" cy="17" r="1.4" fill={CLAY.white} />
          <circle cx="171" cy="21" r="1.4" fill={CLAY.white} />
          <circle cx="171" cy="25" r="1.4" fill={CLAY.white} />
          {/* Chat lines */}
          <rect x="46" y="44" width="76" height="14" rx="6" fill={CLAY.mint} stroke={CLAY.ink} strokeWidth="1.8" />
          <rect x="96" y="64" width="76" height="14" rx="6" fill={CLAY.sky} stroke={CLAY.ink} strokeWidth="1.8" />
          {/* Popup menu */}
          <rect x="108" y="32" width="72" height="58" rx="8" fill={CLAY.white} stroke={CLAY.ink} strokeWidth="2.5" />
          <text x="116" y="47" fontSize="8.5" fontWeight="700" fill={CLAY.inkMuted}>Group info</text>
          <rect x="112" y="53" width="64" height="17" rx="5" fill={CLAY.butter} stroke={CLAY.ink} strokeWidth="1.8" />
          <text x="118" y="65" fontSize="9.5" fontWeight="900" fill={CLAY.ink}>More ▸</text>
          <text x="116" y="82" fontSize="8" fontWeight="700" fill={CLAY.inkMuted}>Export chat</text>
        </svg>
      ) : null}

      {step === 1 && platform === "ios" ? (
        <svg viewBox="0 0 220 124" className="h-full w-full">
          <rect x="34" y="6" width="152" height="112" rx="14" fill={CLAY.white} stroke={CLAY.ink} strokeWidth="3" />
          <path d="M35.5 20a12.5 12.5 0 0 1 12.5-12.5h124A12.5 12.5 0 0 1 184.5 20v16h-149V20z" fill={CLAY.sky} stroke={CLAY.ink} strokeWidth="2.5" />
          {/* Group title tap highlight */}
          <rect x="58" y="11" width="104" height="20" rx="10" fill={CLAY.butter} stroke={CLAY.ink} strokeWidth="2.2" />
          <text x="110" y="24" textAnchor="middle" fontSize="9.5" fontWeight="900" fill={CLAY.ink}>Adda Group ▸</text>
          {/* Tap arrow */}
          <path d="M110 47V34m0 0l-4 5m4-5l4 5" stroke={CLAY.coral} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          {/* Group Info scroll target */}
          <rect x="48" y="54" width="124" height="52" rx="10" fill={CLAY.cream} stroke={CLAY.ink} strokeWidth="2.2" />
          <text x="58" y="70" fontSize="8.5" fontWeight="800" fill={CLAY.inkMuted}>Group Info ↓ Scroll down</text>
          <rect x="56" y="77" width="108" height="20" rx="6" fill={CLAY.mint} stroke={CLAY.ink} strokeWidth="2" />
          <text x="110" y="90" textAnchor="middle" fontSize="9.5" fontWeight="900" fill={CLAY.ink}>Export Chat</text>
        </svg>
      ) : null}

      {step === 2 ? (
        <svg viewBox="0 0 220 124" className="h-full w-full">
          <rect x="26" y="10" width="168" height="104" rx="14" fill={CLAY.white} stroke={CLAY.ink} strokeWidth="3" />
          <text x="110" y="30" textAnchor="middle" fontSize="10.5" fontWeight="900" fill={CLAY.ink}>
            Export Chat Media?
          </text>
          {/* Highlighted Without Media */}
          <rect x="36" y="41" width="148" height="32" rx="10" fill={CLAY.mint} stroke={CLAY.ink} strokeWidth="2.5" />
          <circle cx="51" cy="57" r="7.5" fill={CLAY.green} stroke={CLAY.ink} strokeWidth="2" />
          <path d="M47.5 57l2.5 2.5 4.5-5" fill="none" stroke={CLAY.white} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          <text x="63" y="60" fontSize="9.5" fontWeight="900" fill={CLAY.ink}>Without media</text>
          <rect x="149" y="49.5" width="29" height="15" rx="7.5" fill={CLAY.butter} stroke={CLAY.ink} strokeWidth="1.6" />
          <text x="163.5" y="59.5" textAnchor="middle" fontSize="7.2" fontWeight="900" fill={CLAY.ink}>FAST</text>
          {/* Dimmed Include Media */}
          <rect x="38" y="81" width="144" height="22" rx="8" fill={CLAY.cream} stroke={CLAY.ink} strokeWidth="1.6" strokeDasharray="3 3" opacity="0.6" />
          <text x="110" y="95" textAnchor="middle" fontSize="8.5" fontWeight="700" fill={CLAY.inkMuted}>Include media (skip)</text>
        </svg>
      ) : null}

      {step === 3 ? (
        <svg viewBox="0 0 220 124" className="h-full w-full">
          {/* ZIP Box */}
          <rect x="14" y="24" width="66" height="76" rx="12" fill={CLAY.peach} stroke={CLAY.ink} strokeWidth="2.8" />
          <rect x="36" y="24" width="10" height="44" fill={CLAY.butter} stroke={CLAY.ink} strokeWidth="2" />
          <line x1="36" y1="32" x2="46" y2="32" stroke={CLAY.ink} strokeWidth="2" />
          <line x1="36" y1="40" x2="46" y2="40" stroke={CLAY.ink} strokeWidth="2" />
          <line x1="36" y1="48" x2="46" y2="48" stroke={CLAY.ink} strokeWidth="2" />
          <rect x="24" y="72" width="46" height="18" rx="6" fill={CLAY.white} stroke={CLAY.ink} strokeWidth="2" />
          <text x="47" y="84" textAnchor="middle" fontSize="9.5" fontWeight="900" fill={CLAY.ink}>.zip</text>

          {/* Extract Arrow */}
          <path d="M86 62h38m0 0l-8-8m8 8l-8 8" stroke={CLAY.ink} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="85" y="34" width="44" height="18" rx="9" fill={CLAY.butter} stroke={CLAY.ink} strokeWidth="2" />
          <text x="107" y="46" textAnchor="middle" fontSize="8.5" fontWeight="900" fill={CLAY.ink}>Extract</text>

          {/* Extracted .txt file */}
          <path d="M138 22h48l16 16v64a8 8 0 0 1-8 8h-56a8 8 0 0 1-8-8V30a8 8 0 0 1 8-8z" fill={CLAY.mint} stroke={CLAY.ink} strokeWidth="2.8" strokeLinejoin="round" />
          <path d="M186 22v16h16" fill={CLAY.white} stroke={CLAY.ink} strokeWidth="2.4" strokeLinejoin="round" />
          <line x1="144" y1="52" x2="188" y2="52" stroke={CLAY.ink} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="144" y1="62" x2="178" y2="62" stroke={CLAY.ink} strokeWidth="2.6" strokeLinecap="round" />
          <rect x="139" y="74" width="54" height="20" rx="7" fill={CLAY.white} stroke={CLAY.ink} strokeWidth="2" />
          <text x="166" y="87" textAnchor="middle" fontSize="9.5" fontWeight="900" fill={CLAY.green}>_chat.txt</text>
        </svg>
      ) : null}

      {step === 4 ? (
        <svg viewBox="0 0 220 124" className="h-full w-full">
          {/* Dropzone card */}
          <rect x="20" y="14" width="180" height="96" rx="16" fill={CLAY.mint} stroke={CLAY.ink} strokeWidth="2.8" strokeDasharray="6 4" />
          {/* .txt badge floating in */}
          <rect x="34" y="24" width="58" height="24" rx="8" fill={CLAY.butter} stroke={CLAY.ink} strokeWidth="2.2" transform="rotate(-6 63 36)" />
          <text x="63" y="40" textAnchor="middle" fontSize="9.5" fontWeight="900" fill={CLAY.ink} transform="rotate(-6 63 36)">chat.txt</text>
          {/* Arrow into button */}
          <path d="M98 40c14 0 18 10 18 20m0 0l-5-5m5 5l5-5" fill="none" stroke={CLAY.coral} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          {/* Green button */}
          <rect x="52" y="66" width="116" height="30" rx="15" fill={CLAY.green} stroke={CLAY.ink} strokeWidth="2.5" />
          <text x="110" y="85" textAnchor="middle" fontSize="10.5" fontWeight="900" fill={CLAY.white}>Select .txt file</text>
          {/* Sparkle */}
          <path d="M174 30l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z" fill={CLAY.coral} stroke={CLAY.ink} strokeWidth="1.6" />
        </svg>
      ) : null}
    </div>
  );
}
