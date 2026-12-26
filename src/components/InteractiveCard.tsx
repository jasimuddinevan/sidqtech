"use client";

import { useState } from "react";
import { motion } from "framer-motion";

interface InteractiveCardProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  tone?: "dark" | "light";
  onClick?: () => void;
}

/**
 * Card-level motion wrapper:
 * - Subtle staggered entrance as the card scrolls into view
 * - Gentle hover lift with a soft cursor-following spotlight
 * - Tactile spring press + brief border glow pulse on click/tap
 */
export function InteractiveCard({
  children,
  className = "",
  delay = 0,
  tone = "dark",
  onClick,
}: InteractiveCardProps) {
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [hovering, setHovering] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);

  const isLight = tone === "light";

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
      initial={{ opacity: 0.15, y: 16, scale: 0.988 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: "some" }}
      whileHover={{ y: -3 }}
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
      className={`group/icard relative overflow-hidden ${className}`}
    >
      {/* Soft cursor-tracked spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-300"
        style={{
          opacity: hovering ? 1 : 0,
          background: isLight
            ? `radial-gradient(320px circle at ${pos.x}% ${pos.y}%, rgba(180, 130, 40, 0.1), transparent 72%)`
            : `radial-gradient(340px circle at ${pos.x}% ${pos.y}%, rgba(243, 213, 135, 0.1), transparent 72%)`,
        }}
      />

      {/* Click pulse ring feedback */}
      {pulseKey > 0 && (
        <motion.div
          key={pulseKey}
          aria-hidden="true"
          initial={{ opacity: 0.55, scale: 0.96 }}
          animate={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className={`pointer-events-none absolute inset-0 z-20 rounded-[inherit] ring-1 ${
            isLight ? "ring-amber-700/45" : "ring-amber-300/60"
          }`}
        />
      )}

      <div className="relative z-10 h-full">{children}</div>
    </motion.div>
  );
}
