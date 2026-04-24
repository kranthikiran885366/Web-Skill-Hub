import { Search, MapPin } from "lucide-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { locations } from "@/data/locations.js";

export default function SearchBar({ initialQuery = "", initialLocation = "all", variant = "hero" }) {
  const [query, setQuery] = useState(initialQuery);
  const [loc, setLoc] = useState(initialLocation);
  const [, setLocation] = useLocation();

  function handleSubmit(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (loc && loc !== "all") params.set("location", loc);
    const qs = params.toString();
    setLocation("/courses" + (qs ? `?${qs}` : ""));
  }

  const isHero = variant === "hero";

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex flex-col md:flex-row items-stretch gap-2 rounded-2xl border border-gray-200 bg-white p-2 shadow-lg backdrop-blur-sm ${isHero ? "shadow-purple-200" : ""}`}
    >
      <div className="flex flex-1 items-center gap-2 px-3">
        <Search className="h-5 w-5 text-gray-400 flex-shrink-0" />
        <input
          type="text"
          placeholder="Search courses, topics or providers"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="flex-1 bg-transparent py-3 text-sm md:text-base outline-none placeholder:text-gray-400 text-gray-900"
        />
      </div>
      <div className="hidden md:block w-px bg-gray-200" />
      <div className="flex items-center gap-2 px-3 md:w-56">
        <MapPin className="h-5 w-5 text-gray-400 flex-shrink-0" />
        <Select value={loc} onValueChange={setLoc}>
          <SelectTrigger className="border-0 shadow-none focus:ring-0 px-0 h-auto py-3 text-sm md:text-base text-gray-700">
            <SelectValue placeholder="All formats" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All formats</SelectItem>
            {locations.map((l) => (
              <SelectItem key={l} value={l}>{l}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <Button type="submit" size="lg" className="bg-purple-600 text-white hover:bg-purple-700 px-8">
        Find Courses
      </Button>
    </form>
  );
}
