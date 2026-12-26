"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export type BackdropTheme = "indigo" | "teal" | "violet" | "slate" | "platinum" | "aurora";
export type BackdropTexture = "dot-dark" | "dot-light" | "grid-dark" | "grid-light" | "diag" | "rings";

interface SectionBackdropProps {
  theme: BackdropTheme;
  texture?: BackdropTexture;
}

const ORB_COLORS: Record<BackdropTheme, { left: string; right: string; center?: string }> = {
  indigo: {
    left: "bg-indigo-500/22",
    right: "bg-cyan-400/16",
    center: "bg-violet-600/14",
  },
  teal: {
    left: "bg-cyan-400/20",
    right: "bg-emerald-400/18",
    center: "bg-indigo-500/10",
  },
  violet: {
    left: "bg-violet-500/24",
    right: "bg-fuchsia-500/14",
    center: "bg-indigo-500/15",
  },
  slate: {
    left: "bg-sky-500/16",
    right: "bg-indigo-400/16",
  },
  platinum: {
    left: "bg-indigo-400/18",
    right: "bg-cyan-400/20",
    center: "bg-violet-300/16",
  },
  aurora: {
    left: "bg-indigo-500/26",
    right: "bg-emerald-400/20",
    center: "bg-cyan-400/18",
  },
};

const TEXTURE_CLASS: Record<BackdropTexture, string> = {
  "dot-dark": "bg-dot-dark",
  "dot-light": "bg-dot-light",
  "grid-dark": "bg-grid-dark",
  "grid-light": "bg-grid-light",
  diag: "bg-diag-dark",
  rings: "bg-rings-dark",
};

/**
 * Full-bleed atmospheric background layer with scroll-drifting ambient light fields
 * and subtle geometric texture so every chapter has living depth and distinct tone.
 */
export function SectionBackdrop({ theme, texture = "dot-dark" }: SectionBackdropProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const leftY = useTransform(scrollYProgress, [0, 1], [-48, 56]);
  const rightY = useTransform(scrollYProgress, [0, 1], [54, -46]);
  const centerScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.92, 1.08, 0.94]);

  const colors = ORB_COLORS[theme];
  const isLight = theme === "platinum";

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Texture layer masked smoothly at edges */}
      <div
        className={`absolute inset-0 ${TEXTURE_CLASS[texture]} ${
          isLight
            ? "opacity-90 [mask-image:radial-gradient(ellipse_85%_75%_at_50%_50%,#000_45%,transparent_100%)]"
            : "opacity-80 [mask-image:radial-gradient(ellipse_82%_74%_at_50%_48%,#000_38%,transparent_100%)]"
        }`}
      />

      {/* Scroll-drifting left ambient orb */}
      <motion.div
        style={{ y: leftY }}
        className={`absolute -left-32 top-[8%] h-[28rem] w-[28rem] rounded-full blur-[110px] sm:h-[34rem] sm:w-[34rem] ${colors.left}`}
      />

      {/* Scroll-drifting right ambient orb */}
      <motion.div
        style={{ y: rightY }}
        className={`absolute -right-28 bottom-[6%] h-[26rem] w-[26rem] rounded-full blur-[110px] sm:h-[32rem] sm:w-[32rem] ${colors.right}`}
      />

      {/* Optional subtle center glow */}
      {colors.center && (
        <motion.div
          style={{ scale: centerScale }}
          className={`absolute left-1/2 top-1/2 h-[22rem] w-[42rem] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[120px] ${colors.center}`}
        />
      )}

      {/* Subtle architectural top & bottom hairlines separating tonal chapters */}
      <div
        className={`absolute inset-x-0 top-0 h-px ${
          isLight
            ? "bg-gradient-to-r from-transparent via-indigo-500/25 to-transparent"
            : "bg-gradient-to-r from-transparent via-white/15 to-transparent"
        }`}
      />
      <div
        className={`absolute inset-x-0 bottom-0 h-px ${
          isLight
            ? "bg-gradient-to-r from-transparent via-slate-900/10 to-transparent"
            : "bg-gradient-to-r from-transparent via-white/10 to-transparent"
        }`}
      />
    </div>
  );
}
