import { useLocation } from "wouter";
import { useSiteContent } from "@/services/siteContentService.js";

export default function PageHeader({ eyebrow, title, subtitle, children }) {
  const [location] = useLocation();
  const content = useSiteContent();
  const override = content.pageHeaders?.[location.split("?")[0]] || {};
  const resolvedEyebrow = override.eyebrow ?? eyebrow;
  const resolvedTitle = override.title ?? title;
  const resolvedSubtitle = override.subtitle ?? subtitle;

  return (
    <div className="bg-gradient-to-b from-muted/40 to-transparent border-b border-border">
      <div className="mx-auto max-w-5xl px-4 md:px-8 py-12 md:py-16 text-center">
        {resolvedEyebrow && (
          <p className="text-xs md:text-sm font-semibold text-primary uppercase tracking-wider">
            {resolvedEyebrow}
          </p>
        )}
        <h1 className="mt-3 text-3xl md:text-5xl font-extrabold tracking-tight">{resolvedTitle}</h1>
        {resolvedSubtitle && (
          <p className="mt-4 text-base md:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            {resolvedSubtitle}
          </p>
        )}
        {children && <div className="mt-6">{children}</div>}
      </div>
    </div>
  );
}
