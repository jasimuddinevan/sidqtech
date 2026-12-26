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
  interactive?: boolean;
  ariaPressed?: boolean;
  ariaLabel?: string;
}

/**
 * Theme-aware card wrapper:
 * - Static cards get a subtle entrance + gentle cursor spotlight (no false click affordance).
 * - Clickable cards (`onClick` / `interactive`) add elevation lift, spring tap, ring pulse,
 *   button semantics, and full keyboard (Enter / Space) activation.
 */
export function InteractiveCard({
  children,
  className = "",
  delay = 0,
  tone,
  onClick,
  interactive = false,
  ariaPressed,
  ariaLabel,
}: InteractiveCardProps) {
  const siteTheme = useTheme();
  const isLight = tone === "light" || siteTheme === "light";
  const isInteractive = Boolean(onClick) || interactive;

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

  const triggerAction = () => {
    if (!isInteractive) return;
    setPulseKey((k) => k + 1);
    onClick?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!isInteractive) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      triggerAction();
    }
  };

  return (
    <motion.div
      role={isInteractive ? "button" : undefined}
      tabIndex={isInteractive ? 0 : undefined}
      aria-pressed={isInteractive ? ariaPressed : undefined}
      aria-label={isInteractive ? ariaLabel : undefined}
      initial={{ opacity: 0.2, y: 14, scale: 0.99 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: "some" }}
      whileHover={isInteractive ? { y: -4 } : undefined}
      whileTap={isInteractive ? { scale: 0.985 } : undefined}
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
      onClick={isInteractive ? triggerAction : undefined}
      onKeyDown={isInteractive ? handleKeyDown : undefined}
      className={`interactive-depth-card group/icard relative overflow-hidden ${
        isInteractive
          ? "interactive-action-card cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300"
          : ""
      } ${className}`}
    >
      {/* Prominent theme-aware radial cursor spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 transition-opacity duration-200"
        style={{
          opacity: hovering ? 1 : 0,
          background: isLight
            ? `radial-gradient(360px circle at ${pos.x}% ${pos.y}%, rgba(168, 114, 18, ${isInteractive ? "0.17" : "0.11"}), rgba(18, 19, 22, 0.03) 46%, transparent 74%)`
            : `radial-gradient(360px circle at ${pos.x}% ${pos.y}%, rgba(243, 213, 135, ${isInteractive ? "0.17" : "0.10"}), rgba(255, 255, 255, 0.025) 45%, transparent 74%)`,
        }}
      />

      {/* Crisp spotlight border sheen on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] transition-opacity duration-200"
        style={{
          opacity: hovering ? 1 : 0,
          boxShadow: isLight
            ? `inset 0 0 0 1px rgba(154, 107, 22, ${isInteractive ? "0.46" : "0.24"})`
            : `inset 0 0 0 1px rgba(243, 213, 135, ${isInteractive ? "0.40" : "0.20"})`,
        }}
      />

      {/* Click pulse feedback ring (clickable cards only) */}
      {isInteractive && pulseKey > 0 && (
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
