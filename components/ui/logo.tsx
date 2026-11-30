export function Logo({ size = 28 }: { size?: number }) {
  return (
    <span className="flex items-center gap-2">
      <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
        <defs>
          <linearGradient id="lgP" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFD3DF" /><stop offset="1" stopColor="#F59BB3" /></linearGradient>
          <linearGradient id="lgB" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#BFE1FB" /><stop offset="1" stopColor="#5BA8E0" /></linearGradient>
        </defs>
        <circle cx="20" cy="20" r="18" fill="url(#lgP)" />
        <path d="M20 31c-7-4.5-10-8-10-11.5A5 5 0 0 1 20 17a5 5 0 0 1 10 2.5c0 3.5-3 7-10 11.5Z" fill="url(#lgB)" />
        <ellipse cx="14" cy="12" rx="5" ry="2.6" fill="#fff" opacity="0.5" />
      </svg>
      <span className="bg-gradient-to-b from-[#8FC8F3] to-[#4A9AD8] bg-clip-text text-[size:inherit] font-bold tracking-wide text-transparent" style={{ fontSize: Math.max(18, size * 0.7) }}>IZININ</span>
    </span>
  );
}
