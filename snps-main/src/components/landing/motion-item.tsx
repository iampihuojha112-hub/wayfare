"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { staggerItem } from "@/components/shared/reveal";

/**
 * A client motion child for use inside <Stagger> from server components.
 * Applies the shared staggerItem variant so list items rise in sequence.
 */
export function MotionItem({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div variants={staggerItem} className={className}>
      {children}
    </motion.div>
  );
}
