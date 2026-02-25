"use client";

import { motion } from "framer-motion";

const defaultVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

type Props = {
  children: React.ReactNode;
  className?: string;
  as?: keyof JSX.IntrinsicElements;
  delay?: number;
  duration?: number;
};

/**
 * Wraps content and animates it into view when it scrolls into the viewport.
 * Use for Academy article sections so each part explains the attack clearly with motion.
 */
export function AnimatedSection({
  children,
  className = "",
  as: Component = "div",
  delay = 0,
  duration = 0.5,
}: Props) {
  const MotionComp = motion[Component as keyof typeof motion] as typeof motion.div;
  return (
    <MotionComp
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-40px 0px -40px 0px" }}
      transition={{ duration, delay, ease: [0.25, 0.46, 0.45, 0.94] }}
      variants={defaultVariants}
      className={className}
    >
      {children}
    </MotionComp>
  );
}
