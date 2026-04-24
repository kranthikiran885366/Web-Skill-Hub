export default function PageHeader({ eyebrow, title, subtitle, children }) {
  return (
    <div className="bg-gradient-to-b from-muted/40 to-transparent border-b border-border">
      <div className="mx-auto max-w-5xl px-4 md:px-8 py-12 md:py-16 text-center">
        {eyebrow && (
          <p className="text-xs md:text-sm font-semibold text-primary uppercase tracking-wider">
            {eyebrow}
          </p>
        )}
        <h1 className="mt-3 text-3xl md:text-5xl font-extrabold tracking-tight">{title}</h1>
        {subtitle && (
          <p className="mt-4 text-base md:text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            {subtitle}
          </p>
        )}
        {children && <div className="mt-6">{children}</div>}
      </div>
    </div>
  );
}
