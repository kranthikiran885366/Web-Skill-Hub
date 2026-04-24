import { Twitter, Linkedin, Github, Instagram } from "lucide-react";
import { Link } from "wouter";

const sections = [
  {
    title: "For Learners",
    links: [
      { label: "Browse Courses", href: "/courses" },
      { label: "Browse Providers", href: "/providers" },
      { label: "Learning Profile", href: "/profile" },
      { label: "Career Resources", href: "/courses" },
    ],
  },
  {
    title: "For Instructors",
    links: [
      { label: "Create a Course", href: "/create-course" },
      { label: "Instructor Dashboard", href: "/dashboard" },
      { label: "Become a Partner", href: "/create-course" },
      { label: "Provider Listings", href: "/providers" },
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
            <Link href="/" className="flex items-center gap-2.5">
              <img src={import.meta.env.BASE_URL + "connect2code-logo.png"} alt="Connect2Code" className="h-9 w-9 rounded-lg object-contain" />
              <span className="text-xl font-bold tracking-tight">
                connect<span className="text-primary">2</span>code
              </span>
            </Link>
            <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
              India's modern learning platform — connecting ambitious learners with courses that move careers forward.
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
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Connect2Code. All rights reserved.</p>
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
