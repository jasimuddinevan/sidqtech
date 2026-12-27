"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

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
 * Individual card that pins cleanly beneath the fixed header while subsequent cards
 * glide up and physically stack on top of it with subtle recession scale.
 */
export function StickyStackCard({
  children,
  index,
  total,
  className = "",
}: StickyStackCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  // Keep stacked cards 100% opaque so text from underlying cards never bleeds through
  const isLast = index === total - 1;
  const targetScale = isLast ? 1 : 0.964 + index * 0.012;
  const scale = useTransform(scrollYProgress, [0, 1], [1, targetScale]);
  const topOffset = 94 + index * 18;

  return (
    <div
      ref={ref}
      style={{ top: `${topOffset}px`, zIndex: index + 1 }}
      className="sticky"
    >
      <motion.div style={{ scale, transformOrigin: "50% 0%" }} className={className}>
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Keynote-style clip-path image reveal wrapper for case study photography.
 */
export function KeynoteMediaMask({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ clipPath: "inset(6% 0% 6% 0% round 0px)" }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0% round 0px)" }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
