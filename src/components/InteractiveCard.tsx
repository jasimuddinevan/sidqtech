"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useTheme } from "@/components/ThemeProvider";

interface InteractiveCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  tone?: "dark" | "light";
  onClick?: () => void;
}

/**
 * Theme-aware card interaction wrapper:
 * - Subtle staggered entrance on scroll
 * - Unmistakable cursor-tracking spotlight, border glow, and layered elevation in BOTH Dark & Light modes
 * - Tactile spring press + brief ring pulse on click/tap
 */
export function InteractiveCard({
  children,
  className = "",
  delay = 0,
  tone,
  onClick,
}: InteractiveCardProps) {
  const siteTheme = useTheme();
  const isLight = tone === "light" || siteTheme === "light";

  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [hovering, setHovering] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    setPos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  const handleClick = () => {
    setPulseKey((k) => k + 1);
    onClick?.();
  };

  return (
    <motion.div
      initial={{ opacity: 0.2, y: 14, scale: 0.99 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: "some" }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.985 }}
      transition={{
        duration: 0.42,
        delay,
        ease: [0.22, 1, 0.36, 1],
        scale: { type: "spring", stiffness: 420, damping: 28 },
        y: { type: "spring", stiffness: 360, damping: 26 },
      }}
      onMouseMove={handleMove}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onClick={handleClick}
      className={`interactive-depth-card group/icard relative overflow-hidden ${className}`}
    >
      {/* Prominent theme-aware radial cursor spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-200"
        style={{
          opacity: hovering ? 1 : 0,
          background: isLight
            ? `radial-gradient(360px circle at ${pos.x}% ${pos.y}%, rgba(168, 114, 18, 0.16), rgba(18, 19, 22, 0.04) 46%, transparent 74%)`
            : `radial-gradient(360px circle at ${pos.x}% ${pos.y}%, rgba(243, 213, 135, 0.16), rgba(255, 255, 255, 0.03) 45%, transparent 74%)`,
        }}
      />

      {/* Crisp spotlight border sheen on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] transition-opacity duration-200"
        style={{
          opacity: hovering ? 1 : 0,
          boxShadow: isLight
            ? "inset 0 0 0 1px rgba(154, 107, 22, 0.42)"
            : "inset 0 0 0 1px rgba(243, 213, 135, 0.36)",
        }}
      />

      {/* Click pulse feedback ring */}
      {pulseKey > 0 && (
        <motion.div
          key={pulseKey}
          aria-hidden="true"
          initial={{ opacity: 0.7, scale: 0.96 }}
          animate={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.46, ease: [0.22, 1, 0.36, 1] }}
          className={`pointer-events-none absolute inset-0 z-20 rounded-[inherit] ring-2 ${
            isLight ? "ring-amber-700/55" : "ring-amber-300/65"
          }`}
        />
      )}

      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}
