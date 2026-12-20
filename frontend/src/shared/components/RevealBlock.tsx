import { motion } from "framer-motion";

interface RevealBlockProps {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

/**
 * Плавное появление блока при прокрутке с «крафтовой» кривой замедления.
 */
export function RevealBlock({
  children,
  delay = 0,
  y = 26,
  className = "",
}: RevealBlockProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
