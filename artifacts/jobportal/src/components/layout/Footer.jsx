import { Twitter, Linkedin, Github, Instagram, Mail, MapPin, Phone } from "lucide-react";
import { Link } from "wouter";
import Logo from "@/components/common/Logo.jsx";
import NewsletterForm from "@/components/common/NewsletterForm.jsx";
import { useSiteContent } from "@/services/siteContentService.js";

const sections = [
  {
    title: "Explore",
    links: [
      { label: "Jobs & Internships", href: "/jobs" },
      { label: "Companies", href: "/companies" },
      { label: "Saved Opportunities", href: "/wishlist" },
      { label: "Career Areas", href: "/jobs" },
      { label: "For Employers", href: "/employers" },
    ],
  },
  {
    title: "For Employers",
    links: [
      { label: "Post an Opportunity", href: "/post-opportunity" },
      { label: "Employer Dashboard", href: "/dashboard" },
      { label: "About LaunchGrid", href: "/about" },
      { label: "Company Listings", href: "/companies" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Help & FAQ", href: "/faq" },
      { label: "Trust & Safety", href: "/privacy" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Terms of Service", href: "/terms" },
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Cookies", href: "/cookies" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

export default function Footer() {
  const { footer } = useSiteContent();
  const footerSections = footer.sections || sections;

  return (
    <footer className="border-t border-border bg-muted/30 mt-24">
      <div className="mx-auto max-w-7xl px-4 md:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_3fr] gap-12">
          <div>
            <Logo size="lg" />
            <p className="mt-5 text-sm text-muted-foreground leading-relaxed max-w-sm">
              {footer.description}
            </p>
            <div className="mt-5 space-y-2 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4" /> {footer.location}
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="h-4 w-4" /> {footer.email}
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <Phone className="h-4 w-4" /> {footer.phone}
              </div>
            </div>
            <div className="mt-5 flex items-center gap-2">
              {[
                { Icon: Linkedin, label: "LinkedIn", href: "https://www.linkedin.com/in/launch-grid-608b28440/?isSelfProfile=true" },
                { Icon: Instagram, label: "Instagram", href: "https://www.instagram.com/launch__grid/" },
              ].map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="grid h-9 w-9 place-items-center rounded-md border border-border hover-elevate"
                  aria-label={label}
                >
                  <Icon className="h-4 w-4 text-muted-foreground" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <div className="rounded-2xl border border-border bg-card p-5 md:p-6 mb-8">
              <h4 className="text-base font-semibold">{footer.newsletterTitle}</h4>
              <p className="mt-1 text-sm text-muted-foreground">
                {footer.newsletterDescription}
              </p>
              <div className="mt-4">
                <NewsletterForm variant="inline" />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
              {footerSections.map((sec) => (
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
          </div>
        </div>

        <div className="mt-12 border-t border-border pt-6 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} LaunchGrid. All rights reserved.</p>
          <div className="flex items-center gap-5 text-xs text-muted-foreground">
            <Link href="/privacy" className="hover:text-foreground">Privacy</Link>
            <Link href="/terms" className="hover:text-foreground">Terms</Link>
            <Link href="/cookies" className="hover:text-foreground">Cookies</Link>
            <Link href="/contact" className="hover:text-foreground">Contact</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
