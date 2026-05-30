import { Link } from "wouter";

const sizes = {
  sm: { box: "h-9 w-9", img: "h-7 w-7", text: "text-base" },
  md: { box: "h-14 w-14", img: "h-11 w-11", text: "text-2xl" },
  lg: { box: "h-20 w-20", img: "h-16 w-16", text: "text-3xl" },
  xl: { box: "h-28 w-28", img: "h-24 w-24", text: "text-5xl" },
};

export default function Logo({ size = "md", showText = true, asLink = true, className = "" }) {
  const s = sizes[size] || sizes.md;
  const inner = (
    <div className={`flex items-center gap-2.5 group ${className}`}>
      <span
        className={`${s.box} grid place-items-center transition-all group-hover:scale-110`}
      >
        <img
          src="https://cdn.builder.io/api/v1/image/assets%2F42ec4a81ea5249e581ce511950503427%2F1fbc54e37fd74805a583b0a5a31a885e?format=webp&width=200&height=200"
          alt="Connect2Code"
          className={`${s.img} object-contain mix-blend-multiply`}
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
