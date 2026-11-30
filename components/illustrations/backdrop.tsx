// Pola latar statis: gumpalan pink + biru muda + kilau, mengikuti splash di desain.
export function Backdrop({ variant = "full" }: { variant?: "full" | "soft" }) {
  const full = variant === "full";
  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 430 900" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="bgBlue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#CFE8FB" /><stop offset="1" stopColor="#B5DAF7" /></linearGradient>
        <linearGradient id="bgPink" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE3EB" /><stop offset="1" stopColor="#FBCBD8" /></linearGradient>
      </defs>
      <rect width="430" height="900" fill="#FFF1F5" />
      <path d="M430 0V190C360 230 300 150 330 90C345 55 390 40 430 0Z" fill="url(#bgBlue)" opacity={full ? 0.85 : 0.55} />
      <path d="M0 120C60 90 90 160 50 230C25 270 0 270 0 270Z" fill="url(#bgPink)" opacity={full ? 0.9 : 0} />
      {full && (
        <>
          <path d="M0 640C90 590 170 700 260 690C330 682 380 640 430 650V900H0Z" fill="url(#bgBlue)" opacity="0.8" />
          <path d="M0 760C80 730 150 800 230 790C310 780 370 740 430 770V900H0Z" fill="url(#bgPink)" opacity="0.85" />
          <g fill="#fff" opacity="0.9"><path d="M60 250l5 12 12 5-12 5-5 12-5-12-12-5 12-5z" /><path d="M370 400l4 9 9 4-9 4-4 9-4-9-9-4 9-4z" /></g>
          <g fill="#F7B8C8" opacity="0.9"><path d="M40 330l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" /></g>
        </>
      )}
    </svg>
  );
}
