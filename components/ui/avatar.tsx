export function Avatar({ name, size = 40 }: { name: string; size?: number }) {
  const initials = name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return (
    <span
      style={{ width: size, height: size, fontSize: size * 0.34 }}
      className="flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#FFD3DF] to-[#8FC8F3] font-semibold text-white shadow-[4px_5px_10px_rgba(36,55,70,0.18),inset_0_2px_3px_rgba(255,255,255,0.85),inset_0_-3px_5px_rgba(0,0,0,0.1)] ring-2 ring-white"
    >
      {initials}
    </span>
  );
}
