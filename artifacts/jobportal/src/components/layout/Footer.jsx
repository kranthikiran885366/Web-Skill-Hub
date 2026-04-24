import { Briefcase, Twitter, Linkedin, Github, Instagram } from "lucide-react";
import { Link } from "wouter";

const sections = [
  {
    title: "For Job Seekers",
    links: [
      { label: "Browse Jobs", href: "/jobs" },
      { label: "Browse Companies", href: "/companies" },
      { label: "Build Your Resume", href: "/profile" },
      { label: "Career Advice", href: "/jobs" },
    ],
  },
  {
    title: "For Recruiters",
    links: [
      { label: "Post a Job", href: "/post-job" },
      { label: "Recruiter Dashboard", href: "/dashboard" },
      { label: "Pricing", href: "/post-job" },
      { label: "Talent Search", href: "/companies" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/" },
      { label: "Press", href: "/" },
      { label: "Contact", href: "/" },
      { label: "Trust & Safety", href: "/" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="border-t border-border bg-muted/30 mt-24">
      <div className="mx-auto max-w-7xl px-4 md:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div>
            <Link href="/" className="flex items-center gap-2">
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-primary-foreground">
                <Briefcase className="h-5 w-5" strokeWidth={2.5} />
              </div>
              <span className="text-xl font-bold tracking-tight">
                Job<span className="text-primary">Portal</span>
              </span>
            </Link>
            <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
              India's modern job marketplace — connecting ambitious talent with companies that move fast.
            </p>
            <div className="mt-5 flex items-center gap-2">
              {[Twitter, Linkedin, Github, Instagram].map((Icon, i) => (
                <a key={i} href="#" className="grid h-9 w-9 place-items-center rounded-md border border-border hover-elevate" aria-label="social link">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </a>
              ))}
            </div>
          </div>

          {sections.map((sec) => (
            <div key={sec.title}>
              <h4 className="text-sm font-semibold text-foreground">{sec.title}</h4>
              <ul className="mt-4 space-y-2.5">
                {sec.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-sm text-muted-foreground hover:text-primary transition-colors">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 border-t border-border pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} JobPortal. All rights reserved.</p>
          <div className="flex items-center gap-5 text-xs text-muted-foreground">
            <a href="#" className="hover:text-foreground">Privacy</a>
            <a href="#" className="hover:text-foreground">Terms</a>
            <a href="#" className="hover:text-foreground">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
