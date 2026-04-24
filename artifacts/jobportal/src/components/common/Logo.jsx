import { Link } from "wouter";

const sizes = {
  sm: { box: "h-9 w-9", img: "h-7 w-7", text: "text-base" },
  md: { box: "h-13 w-13", img: "h-10 w-10", text: "text-2xl" },
  lg: { box: "h-16 w-16", img: "h-12 w-12", text: "text-3xl" },
  xl: { box: "h-24 w-24", img: "h-20 w-20", text: "text-4xl" },
};

export default function Logo({ size = "md", showText = true, asLink = true, className = "" }) {
  const s = sizes[size] || sizes.md;
  const inner = (
    <div className={`flex items-center gap-2.5 group ${className}`}>
      <span
        className={`${s.box} grid place-items-center rounded-2xl bg-gradient-to-br from-purple-500/20 via-purple-400/10 to-pink-400/15 border border-purple-300/40 shadow-lg shadow-purple-200/50 transition-all group-hover:scale-110 group-hover:shadow-xl group-hover:shadow-purple-300/60`}
      >
        <img
          src={import.meta.env.BASE_URL + "connect2code-logo.png"}
          alt="Connect2Code"
          className={`${s.img} object-contain drop-shadow-sm`}
        />
      </span>
      {showText && (
        <span className={`${s.text} font-extrabold tracking-tighter leading-none bg-gradient-to-r from-gray-900 to-purple-700 bg-clip-text text-transparent`}>
          connect<span className="text-transparent bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text">2</span>code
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
