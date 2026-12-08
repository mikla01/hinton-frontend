const VARIANTS = {
  primary:
    "bg-accent text-white hover:bg-accent-hover dark:bg-accent-dark dark:text-[#0f111a] dark:hover:brightness-110",
  secondary:
    "border border-hairline bg-surface text-ink hover:bg-surface-muted dark:border-hairline-dark dark:bg-surface-dark dark:text-ink-dark dark:hover:bg-surface-dark-muted",
  ghost:
    "text-ink-muted hover:bg-surface-muted hover:text-ink dark:text-ink-dark-muted dark:hover:bg-surface-dark-muted dark:hover:text-ink-dark",
  spark:
    "bg-spark text-white hover:brightness-110 dark:bg-spark-dark dark:text-[#111831]",
};

export default function Button({
  children,
  variant = "primary",
  className = "",
  ...rest
}) {
  return (
    <button
      className={`inline-flex h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${VARIANTS[variant] || VARIANTS.primary} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}
