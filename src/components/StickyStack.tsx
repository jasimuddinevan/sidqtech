"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

interface StickyStackProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * Container for sticky stacking cards.
 * Note: Ancestors must not set `overflow: hidden` so native CSS `position: sticky` pins smoothly.
 */
export function StickyStack({ children, className = "" }: StickyStackProps) {
  return <div className={`relative space-y-6 md:space-y-8 ${className}`}>{children}</div>;
}

interface StickyStackCardProps {
  children: React.ReactNode;
  index: number;
  total: number;
  className?: string;
}

/**
 * Individual card that glides up softly with exact scroll progress, settles smoothly
 * into its sticky position, and gently recedes as subsequent cards stack over it.
 */
export function StickyStackCard({
  children,
  index,
  total,
  className = "",
}: StickyStackCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  // Incoming scroll progress: as card approaches sticky top
  const { scrollYProgress: enterProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 22%"],
  });

  // Recession scroll progress: once card pins and next card rides over it
  const { scrollYProgress: exitProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  // Keep stacked cards 100% opaque so text from underlying cards never bleeds through
  const isLast = index === total - 1;
  const targetScale = isLast ? 1 : 0.964 + index * 0.012;
  const enterY = useTransform(enterProgress, [0, 1], reduced ? [0, 0] : [28, 0]);
  const enterScale = useTransform(enterProgress, [0, 1], reduced ? [1, 1] : [0.968, 1]);
  const exitScale = useTransform(exitProgress, [0, 1], reduced ? [1, 1] : [1, targetScale]);
  const topOffset = 94 + index * 18;

  return (
    <div
      ref={ref}
      style={{ top: `${topOffset}px`, zIndex: index + 1 }}
      className="sticky"
    >
      <motion.div
        style={{ y: enterY, scale: enterScale, transformOrigin: "50% 0%" }}
        className="will-change-transform"
      >
        <motion.div
          style={{ scale: exitScale, transformOrigin: "50% 0%" }}
          className={className}
        >
          {children}
        </motion.div>
      </motion.div>
    </div>
  );
}

/**
 * Scroll-scrubbed clip-path image reveal wrapper for case study photography
 * so imagery unrolls smoothly in exact lockstep with scrolling.
 */
export function KeynoteMediaMask({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 95%", "start 42%"],
  });
  const clipPath = useTransform(
    scrollYProgress,
    [0, 1],
    reduced
      ? ["inset(0% 0% 0% 0% round 0px)", "inset(0% 0% 0% 0% round 0px)"]
      : ["inset(8% 0% 8% 0% round 0px)", "inset(0% 0% 0% 0% round 0px)"]
  );

  return (
    <motion.div ref={ref} style={{ clipPath }} className={className}>
      {children}
    </motion.div>
  );
}
