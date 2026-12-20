interface ChalkTagProps {
  children: React.ReactNode;
  variant?: "default" | "tilt-right" | "muted";
  compact?: boolean;
  className?: string;
}

/**
 * Чёрная меловая бирка — визуальная отсылка к реальным ценникам на витрине «Арии».
 */
export function ChalkTag({
  children,
  variant = "default",
  compact = false,
  className = "",
}: ChalkTagProps) {
  const classes = [
    "chalk-tag",
    variant === "tilt-right" ? "tilt-right" : "",
    variant === "muted" ? "muted" : "",
    compact ? "compact" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return <span className={classes}>{children}</span>;
}
