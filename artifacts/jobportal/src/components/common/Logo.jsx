import { Link } from "wouter";

const sizes = {
  sm: { box: "h-9 w-auto", text: "text-base" },
  md: { box: "h-12 w-auto", text: "text-xl" },
  lg: { box: "h-16 w-auto", text: "text-3xl" },
  xl: { box: "h-20 w-auto", text: "text-5xl" },
};

function BrandMark({ size = "md" }) {
  const pixel = {
    sm: 32,
    md: 48,
    lg: 64,
    xl: 88,
  }[size] || 48;

  return (
    <img
      src="/branding/launchgrid-emblem.png"
      alt="LaunchGrid emblem"
      width={pixel}
      height={pixel}
      className="block h-auto w-auto max-h-full"
      draggable={false}
    />
  );
}

export default function Logo({ size = "md", showText = true, asLink = true, className = "" }) {
  const s = sizes[size] || sizes.md;
  const inner = (
    <div className={`flex items-center gap-2.5 group ${className}`}>
      <span className={`${s.box} flex items-center justify-center transition-transform group-hover:scale-[1.02]`}>
        <BrandMark size={size} />
      </span>
      {showText && (
        <span className={`${s.text} font-black leading-none tracking-[-0.08em]`}>
          <span className="text-slate-900 dark:text-slate-50">Launch</span>
          <span className="text-blue-600 dark:text-blue-400">Grid</span>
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
