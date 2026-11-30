export function Card({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`clay-card p-4 ${className}`}>{children}</div>;
}
