import { Link } from "wouter";

const sizes = {
  sm: { box: "h-9 w-9", img: "h-7 w-7", text: "text-base" },
  md: { box: "h-11 w-11", img: "h-9 w-9", text: "text-xl" },
  lg: { box: "h-14 w-14", img: "h-11 w-11", text: "text-2xl" },
  xl: { box: "h-20 w-20", img: "h-16 w-16", text: "text-3xl" },
};

export default function Logo({ size = "md", showText = true, asLink = true, className = "" }) {
  const s = sizes[size] || sizes.md;
  const inner = (
    <div className={`flex items-center gap-2.5 group ${className}`}>
      <span
        className={`${s.box} grid place-items-center rounded-xl bg-gradient-to-br from-primary/15 via-card to-secondary/15 border border-primary/20 shadow-sm transition-transform group-hover:scale-105 group-hover:shadow-md`}
      >
        <img
          src={import.meta.env.BASE_URL + "connect2code-logo.png"}
          alt="Connect2Code"
          className={`${s.img} object-contain`}
        />
      </span>
      {showText && (
        <span className={`${s.text} font-extrabold tracking-tight leading-none`}>
          connect<span className="text-primary">2</span>code
        </span>
      )}
    </div>
  );
  if (!asLink) return inner;
  return (
    <Link href="/" aria-label="Connect2Code home">
      {inner}
    </Link>
  );
}
