const stats = [
  { value: "900+", label: "Live courses" },
  { value: "180+", label: "Provider partners" },
  { value: "1.2M", label: "Active learners" },
  { value: "96%", label: "Course satisfaction" },
];

export default function Stats() {
  return (
    <section className="py-12 bg-card border-y border-border">
      <div className="mx-auto max-w-7xl px-4 md:px-8 grid grid-cols-2 md:grid-cols-4 gap-8">
        {stats.map((s) => (
          <div key={s.label} className="text-center">
            <p className="text-3xl md:text-4xl font-bold text-primary">{s.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
