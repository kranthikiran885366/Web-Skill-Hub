import { Sparkles } from "lucide-react";
import NewsletterForm from "@/components/common/NewsletterForm.jsx";
import { useSiteContent } from "@/services/siteContentService.js";

export default function NewsletterBand() {
  const { home } = useSiteContent();
  const content = home.newsletter;

  return (
    <section className="mx-auto max-w-7xl px-4 md:px-8 py-20">
      <div className="rounded-3xl bg-gradient-to-br from-foreground via-foreground to-foreground/90 text-background p-10 md:p-14 relative overflow-hidden">
        <div aria-hidden className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-primary/30 blur-3xl" />
        <div aria-hidden className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-secondary/20 blur-3xl" />
        <div className="relative grid md:grid-cols-2 gap-10 items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/20 backdrop-blur px-3 py-1.5 text-xs font-semibold text-primary-foreground border border-primary/30">
              <Sparkles className="h-3.5 w-3.5" /> {content.eyebrow}
            </div>
            <h2 className="mt-4 text-3xl md:text-4xl font-extrabold tracking-tight">
              {content.title}
            </h2>
            <p className="mt-3 text-base opacity-80 leading-relaxed">
              {content.description}
            </p>
          </div>
          <div>
            <div className="rounded-2xl bg-background text-foreground p-5">
              <NewsletterForm variant="inline" />
              <p className="mt-3 text-xs text-muted-foreground">
                {content.privacyNote.split("privacy policy")[0]}<a href="/privacy" className="underline">privacy policy</a>{content.privacyNote.split("privacy policy").slice(1).join("privacy policy")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
