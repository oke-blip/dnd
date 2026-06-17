"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const SPRING_PANEL = { type: "spring" as const, stiffness: 320, damping: 26 };

const FROM = {
  left: { x: -72, opacity: 0 },
  right: { x: 72, opacity: 0 },
  bottom: { y: 56, opacity: 0 },
  top: { y: -44, opacity: 0 },
};

export function BattleSlidePanel({
  from,
  delay = 0,
  className,
  children,
}: {
  from: keyof typeof FROM;
  delay?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <motion.div
      className={cn(className)}
      initial={FROM[from]}
      animate={{ x: 0, y: 0, opacity: 1 }}
      transition={{ ...SPRING_PANEL, delay }}
    >
      {children}
    </motion.div>
  );
}
