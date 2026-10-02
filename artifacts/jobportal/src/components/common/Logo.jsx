import { Link } from "wouter";

const sizes = {
  sm: { box: "h-9 w-9", mark: "text-sm", text: "text-base" },
  md: { box: "h-11 w-11", mark: "text-base", text: "text-xl" },
  lg: { box: "h-14 w-14", mark: "text-lg", text: "text-2xl" },
  xl: { box: "h-20 w-20", mark: "text-2xl", text: "text-3xl" },
};

export default function Logo({ size = "md", showText = true, asLink = true, className = "" }) {
  const s = sizes[size] || sizes.md;
  const inner = (
    <div className={`flex items-center gap-2.5 group ${className}`}>
      <span
        className={`${s.box} grid place-items-center rounded-xl bg-gradient-to-br from-primary/15 via-card to-secondary/15 border border-primary/20 shadow-sm transition-transform group-hover:scale-105 group-hover:shadow-md`}
      >
        <span className={`${s.mark} font-black tracking-tighter text-primary`} aria-hidden="true">LG</span>
      </span>
      {showText && (
        <span className={`${s.text} font-extrabold tracking-tight leading-none`}>
          Launch<span className="text-primary">Grid</span>
        </span>
      )}
    </div>
  );
  if (!asLink) return inner;
  return (
    <Link href="/" aria-label="LaunchGrid home">
      {inner}
    </Link>
  );
}
