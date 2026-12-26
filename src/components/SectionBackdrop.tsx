"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export type BackdropTheme = "indigo" | "teal" | "violet" | "slate" | "platinum" | "aurora";
export type BackdropTexture = "dot-dark" | "dot-light" | "grid-dark" | "grid-light" | "diag" | "rings";

interface SectionBackdropProps {
  theme: BackdropTheme;
  texture?: BackdropTexture;
}

// Whisper-soft, eye-friendly ambient lighting unified around warm champagne, stone, and muted slate
const ORB_COLORS: Record<BackdropTheme, { left: string; right: string; center?: string }> = {
  indigo: {
    left: "bg-slate-400/[0.06]",
    right: "bg-amber-300/[0.05]",
  },
  teal: {
    left: "bg-amber-300/[0.055]",
    right: "bg-slate-400/[0.06]",
  },
  violet: {
    left: "bg-stone-300/[0.05]",
    right: "bg-amber-400/[0.045]",
  },
  slate: {
    left: "bg-slate-300/[0.05]",
    right: "bg-amber-300/[0.04]",
  },
  platinum: {
    left: "bg-amber-300/[0.11]",
    right: "bg-stone-400/[0.12]",
  },
  aurora: {
    left: "bg-amber-300/[0.07]",
    right: "bg-slate-300/[0.06]",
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

export function SectionBackdrop({ theme, texture = "dot-dark" }: SectionBackdropProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const leftY = useTransform(scrollYProgress, [0, 1], [-42, 46]);
  const rightY = useTransform(scrollYProgress, [0, 1], [46, -42]);

  const colors = ORB_COLORS[theme];
  const isLight = theme === "platinum";

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div
        className={`absolute inset-0 ${TEXTURE_CLASS[texture]} ${
          isLight
            ? "opacity-55 [mask-image:radial-gradient(ellipse_85%_75%_at_50%_50%,#000_42%,transparent_100%)]"
            : "opacity-45 [mask-image:radial-gradient(ellipse_82%_74%_at_50%_48%,#000_35%,transparent_100%)]"
        }`}
      />

      <motion.div
        style={{ y: leftY }}
        className={`absolute -left-32 top-[8%] h-[28rem] w-[28rem] rounded-full blur-[120px] sm:h-[34rem] sm:w-[34rem] ${colors.left}`}
      />

      <motion.div
        style={{ y: rightY }}
        className={`absolute -right-28 bottom-[6%] h-[26rem] w-[26rem] rounded-full blur-[120px] sm:h-[32rem] sm:w-[32rem] ${colors.right}`}
      />

      <div
        className={`absolute inset-x-0 top-0 h-px ${
          isLight
            ? "bg-gradient-to-r from-transparent via-stone-900/10 to-transparent"
            : "bg-gradient-to-r from-transparent via-white/10 to-transparent"
        }`}
      />
      <div
        className={`absolute inset-x-0 bottom-0 h-px ${
          isLight
            ? "bg-gradient-to-r from-transparent via-stone-900/10 to-transparent"
            : "bg-gradient-to-r from-transparent via-white/8 to-transparent"
        }`}
      />
    </div>
  );
}
