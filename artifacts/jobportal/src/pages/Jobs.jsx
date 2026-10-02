import { useEffect, useMemo, useState } from "react";
import { useSearch } from "wouter";
import PageShell from "@/components/layout/PageShell.jsx";
import JobCard from "@/components/jobs/JobCard.jsx";
import JobFilters from "@/components/jobs/JobFilters.jsx";
import SearchBar from "@/components/jobs/SearchBar.jsx";
import { useJobs } from "@/hooks/useJobsData.js";
import { searchJobs, filterJobs, sortJobs } from "@/services/jobService.js";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SlidersHorizontal, BookOpen } from "lucide-react";
import { useSiteContent } from "@/services/siteContentService.js";

const defaultFilters = {
  locations: [],
  workModes: [],
  types: [],
  levels: [],
  categories: [],
  companies: [],
  duration: [0, 24],
  salaryMax: 3000000,
  salarySpecifiedOnly: false,
};

export default function Jobs() {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const initialQuery = params.get("q") || "";
  const initialLocation = params.get("location");
  const initialCategory = params.get("category");

  const allJobs = useJobs();
  const { pageHeaders } = useSiteContent();
  const heading = pageHeaders["/jobs"] || {};
  const [query, setQuery] = useState(initialQuery);
  const [filters, setFilters] = useState({
    ...defaultFilters,
    locations: initialLocation && initialLocation !== "all" ? [initialLocation] : [],
    categories: initialCategory ? [initialCategory] : [],
  });
  const [sortBy, setSortBy] = useState("recent");

  useEffect(() => {
    setQuery(params.get("q") || "");
    const loc = params.get("location");
    const cat = params.get("category");
    setFilters((f) => ({
      ...f,
      locations: loc && loc !== "all" ? [loc] : f.locations,
      categories: cat ? [cat] : f.categories,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const results = useMemo(() => {
    let list = searchJobs(allJobs, query);
    list = filterJobs(list, filters);
    list = sortJobs(list, sortBy);
    return list;
  }, [allJobs, query, filters, sortBy]);

  function reset() {
    setFilters(defaultFilters);
    setQuery("");
  }

  return (
    <PageShell>
      <div className="bg-muted/30 border-b border-border">
        <div className="mx-auto max-w-7xl px-4 md:px-8 py-8">
          <h1 className="text-2xl md:text-3xl font-bold">{heading.title || "Explore opportunities"}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {heading.subtitle || `${results.length.toLocaleString("en-IN")} opportunities matching your search`}
          </p>
          <div className="mt-5">
            <SearchBar initialQuery={query} initialLocation={filters.locations[0] || "all"} variant="page" />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 md:px-8 py-8">
        <div className="grid lg:grid-cols-[280px_1fr] gap-6">
          <div className="hidden lg:block">
            <div className="sticky top-20">
              <JobFilters filters={filters} setFilters={setFilters} onReset={reset} />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between flex-wrap gap-3 mb-4">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden gap-2">
                    <SlidersHorizontal className="h-4 w-4" /> Filters
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 overflow-y-auto">
                  <SheetHeader>
                    <SheetTitle>Filters</SheetTitle>
                  </SheetHeader>
                  <div className="mt-4">
                    <JobFilters filters={filters} setFilters={setFilters} onReset={reset} />
                  </div>
                </SheetContent>
              </Sheet>

              <div className="ml-auto flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Sort by</span>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-44">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="recent">Recently posted</SelectItem>
                    <SelectItem value="deadline">Closing soon</SelectItem>
                    <SelectItem value="salary_high">Salary: highest first</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {results.length === 0 ? (
              <div className="rounded-xl border border-dashed border-border bg-card/50 p-16 text-center">
                <div className="mx-auto h-12 w-12 rounded-full bg-muted grid place-items-center">
                  <BookOpen className="h-6 w-6 text-muted-foreground" />
                </div>
                <h3 className="mt-4 font-semibold">No opportunities match your filters</h3>
                <p className="mt-1 text-sm text-muted-foreground">Try clearing a filter or broadening your search.</p>
                <Button onClick={reset} variant="outline" className="mt-4">Clear filters</Button>
              </div>
            ) : (
              <div className="space-y-4">
                {results.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </PageShell>
  );
}
