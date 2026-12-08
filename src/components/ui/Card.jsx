export default function Card({ children, className = "" }) {
  return (
    <div
      className={`rounded-2xl border border-hairline bg-surface p-5 shadow-card dark:border-hairline-dark dark:bg-surface-dark dark:shadow-card-dark ${className}`}
    >
      {children}
    </div>
  );
}
