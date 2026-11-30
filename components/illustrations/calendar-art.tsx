// Ilustrasi kalender ala clay (SVG statis, ringan).
export function CalendarArt({ size = 220 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 240 240" role="img" aria-label="Kalender izin">
      <defs>
        <linearGradient id="cBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE9EF" /><stop offset="1" stopColor="#F8B4C6" /></linearGradient>
        <linearGradient id="cPage" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#FFF0F4" /></linearGradient>
        <linearGradient id="cBlue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#BFE1FB" /><stop offset="1" stopColor="#6FB2EA" /></linearGradient>
        <linearGradient id="cLeaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#D5ECFC" /><stop offset="1" stopColor="#8FC8F3" /></linearGradient>
        <filter id="cShadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#F27A9B" floodOpacity="0.28" /></filter>
      </defs>
      <ellipse cx="120" cy="214" rx="78" ry="10" fill="#8FC8F3" opacity="0.28" />
      <g filter="url(#cShadow)">
        <rect x="42" y="52" width="136" height="148" rx="26" fill="url(#cBody)" transform="rotate(-6 110 126)" />
        <rect x="52" y="70" width="116" height="120" rx="18" fill="url(#cPage)" transform="rotate(-6 110 126)" />
      </g>
      <g transform="rotate(-6 110 126)" fill="#F7B8C8"><rect x="62" y="84" width="60" height="8" rx="4" /><rect x="62" y="102" width="86" height="8" rx="4" opacity="0.7" /><rect x="62" y="120" width="72" height="8" rx="4" opacity="0.5" /></g>
      <g transform="rotate(-6 110 126)" fill="none" stroke="#F4A3B8" strokeWidth="6" strokeLinecap="round"><path d="M68 54v-14M96 50v-14M124 46v-14M152 42v-14" /></g>
      <circle cx="158" cy="162" r="30" fill="url(#cBlue)" />
      <circle cx="158" cy="162" r="30" fill="none" stroke="#fff" strokeOpacity="0.6" strokeWidth="3" />
      <path d="M144 162l10 10 18-20" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <g><path d="M196 118c22-6 34 8 30 28-20 4-34-6-30-28Z" fill="url(#cLeaf)" /><path d="M200 168c-20-14-8-36 12-34 8 18 2 32-12 34Z" fill="#B5DAF7" /></g>
      <path d="M72 206c-14-6-12-22 2-24 10 8 10 18-2 24Z" fill="#F7B8C8" />
      <path d="M38 52l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#fff" />
    </svg>
  );
}
