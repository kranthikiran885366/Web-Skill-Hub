import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import SearchBar from "@/components/jobs/SearchBar.jsx";
import { SiReact, SiNodedotjs, SiPython, SiGithub, SiGooglecloud, SiKubernetes, SiDocker, SiOpenjdk } from "react-icons/si";
import { ArrowRight, TrendingUp } from "lucide-react";

const floatingLogos = [
  { Icon: SiReact, color: "#61dafb", className: "top-[12%] left-[6%] hidden md:block", size: 56, label: "React" },
  { Icon: SiNodedotjs, color: "#5fa04e", className: "top-[6%] left-[42%]", size: 48, label: "Node.js" },
  { Icon: SiPython, color: "#3776ab", className: "top-[20%] right-[6%] hidden md:block", size: 60, label: "Python" },
  { Icon: SiGithub, color: "#181717", className: "top-[60%] left-[3%] hidden lg:block", size: 52, label: "GitHub" },
  { Icon: SiGooglecloud, color: "#4285F4", className: "top-[58%] right-[4%] hidden md:block", size: 48, label: "GCP" },
  { Icon: SiKubernetes, color: "#326ce5", className: "bottom-[8%] left-[14%] hidden lg:block", size: 44, label: "K8s" },
  { Icon: SiDocker, color: "#2496ed", className: "bottom-[12%] right-[16%] hidden lg:block", size: 48, label: "Docker" },
  { Icon: SiOpenjdk, color: "#ed8b00", className: "top-[40%] right-[20%] hidden xl:block", size: 44, label: "Java" },
];

export default function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* grid background */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.4]"
        style={{
          backgroundImage:
            "linear-gradient(to right, hsl(var(--border)) 1px, transparent 1px), linear-gradient(to bottom, hsl(var(--border)) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
          maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
        }}
      />
      {/* glow */}
      <div aria-hidden className="absolute -top-32 left-1/2 -translate-x-1/2 h-96 w-[60rem] rounded-full bg-primary/10 blur-3xl" />

      {/* floating logos */}
      {floatingLogos.map((l, i) => (
        <div
          key={i}
          className={`absolute ${l.className} animate-[float_6s_ease-in-out_infinite]`}
          style={{ animationDelay: `${i * 0.4}s` }}
          aria-label={l.label}
        >
          <div className="grid place-items-center bg-card rounded-2xl shadow-md border border-border" style={{ height: l.size, width: l.size }}>
            <l.Icon style={{ color: l.color, fontSize: l.size * 0.55 }} />
          </div>
          <p className="mt-1 text-center text-[10px] font-medium text-muted-foreground">{l.label}</p>
        </div>
      ))}

      <div className="relative mx-auto max-w-5xl px-4 md:px-8 py-20 md:py-28 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-sm">
          <TrendingUp className="h-3.5 w-3.5 text-primary" />
          <span>Over 50,000 jobs from India's top companies</span>
        </div>

        <h1 className="mt-6 font-bold tracking-tight text-4xl sm:text-5xl md:text-6xl lg:text-7xl leading-[1.05]">
          Find your <span className="bg-primary text-primary-foreground rounded-lg px-2 py-0.5 inline-block rotate-[-1deg]">dream</span> job
          <br />
          and grow your <span className="bg-secondary text-secondary-foreground rounded-lg px-2 py-0.5 inline-block rotate-[1deg]">career</span>
        </h1>

        <p className="mt-6 mx-auto max-w-2xl text-base md:text-lg text-muted-foreground">
          The fastest way to discover roles at startups and global tech companies hiring across India. Trusted by recruiters at Razorpay, Flipkart, Swiggy and more.
        </p>

        <div className="mt-10 mx-auto max-w-3xl">
          <SearchBar />
        </div>

        <div className="mt-6 flex items-center justify-center flex-wrap gap-3">
          <Link href="/jobs">
            <Button size="lg" className="bg-primary text-primary-foreground hover:opacity-90 px-7">
              Explore Jobs <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
          <Link href="/post-job">
            <Button size="lg" variant="outline" className="px-7">
              Post a Job
            </Button>
          </Link>
        </div>

        <div className="mt-8 text-xs text-muted-foreground">
          Popular searches: <span className="text-foreground/80">React Developer · Data Scientist · Product Manager · DevOps · UX Designer</span>
        </div>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-12px) rotate(2deg); }
        }
      `}</style>
    </section>
  );
}
