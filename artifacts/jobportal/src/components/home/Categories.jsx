import { Link } from "wouter";
import { categories } from "@/data/categories.js";
import * as Icons from "lucide-react";

export default function Categories() {
  return (
    <section className="py-16 md:py-20">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-sm font-semibold text-primary uppercase tracking-wide">Browse by category</p>
          <h2 className="mt-3 text-3xl md:text-4xl font-bold">Explore roles by career area</h2>
          <p className="mt-3 text-muted-foreground">Find early-career opportunities across technology, business, design and more.</p>
        </div>

        <div className="mt-12 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.map((c) => {
            const Icon = Icons[c.icon] || Icons.BookOpen;
            return (
              <Link key={c.id} href={`/jobs?category=${c.id}`}>
                <article className="group hover-elevate rounded-xl border border-border bg-card p-5 transition-all hover:border-primary/30 hover:shadow-md cursor-pointer">
                  <div className={`grid h-12 w-12 place-items-center rounded-lg ${c.color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-semibold group-hover:text-primary transition-colors">{c.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{c.count} illustrative {c.count === 1 ? "opportunity" : "opportunities"}</p>
                </article>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
