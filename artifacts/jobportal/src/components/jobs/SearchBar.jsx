import { Search, MapPin } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSiteContent } from "@/services/siteContentService.js";

export default function SearchBar({ initialQuery = "", initialLocation = "all", variant = "hero" }) {
  const [query, setQuery] = useState(initialQuery);
  const [loc, setLoc] = useState(initialLocation);
  const [, setLocation] = useLocation();
  const { locations } = useSiteContent();

  function handleSubmit(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (loc && loc !== "all") params.set("location", loc);
    const qs = params.toString();
    setLocation("/jobs" + (qs ? `?${qs}` : ""));
  }

  const isHero = variant === "hero";

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex flex-col md:flex-row items-stretch gap-2 rounded-2xl border border-border bg-card p-2 shadow-lg ${isHero ? "shadow-primary/10" : ""}`}
    >
      <div className="flex flex-1 items-center gap-2 px-3">
        <Search className="h-5 w-5 text-muted-foreground flex-shrink-0" />
        <input
          type="text"
          placeholder="Job title, company, skill, or keyword"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 bg-transparent py-3 text-sm md:text-base outline-none placeholder:text-muted-foreground"
        />
      </div>
      <div className="hidden md:block w-px bg-border" />
      <div className="flex items-center gap-2 px-3 md:w-56">
        <MapPin className="h-5 w-5 text-muted-foreground flex-shrink-0" />
        <Select value={loc} onValueChange={setLoc}>
          <SelectTrigger className="border-0 shadow-none focus:ring-0 px-0 h-auto py-3 text-sm md:text-base">
            <SelectValue placeholder="Location" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All locations</SelectItem>
            {locations.map((l) => (
              <SelectItem key={l} value={l}>{l}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" size="lg" className="bg-primary text-primary-foreground hover:opacity-90 px-8">
        Find Opportunities
      </Button>
    </form>
  );
}
