import { motion } from "framer-motion";
import type { ReactNode } from "react";

export function Screen({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.22, ease: "easeOut" }}
      className={`mx-auto min-h-dvh w-full max-w-3xl pb-8 ${className}`}
    >
      {children}
    </motion.main>
  );
}
