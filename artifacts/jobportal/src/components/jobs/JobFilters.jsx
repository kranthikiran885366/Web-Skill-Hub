import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { useCompanies } from "@/hooks/useCompanies.js";
import { useSiteContent } from "@/services/siteContentService.js";
import { ChevronDown, ChevronUp, X } from "lucide-react";

const formats = ["On-site", "Hybrid", "Remote"];
const types = ["Full-time", "Internship", "Graduate Program", "Research Internship"];
const levels = ["Not specified"];

function Section({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-border pb-4 mb-4 last:border-0 last:pb-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center justify-between w-full text-left font-semibold text-sm text-foreground"
      >
        {title}
        {open ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
      </button>
      {open && <div className="mt-3 space-y-2">{children}</div>}
    </div>
  );
}

function ToggleRow({ checked, onChange, label, count }) {
  return (
    <label className="flex items-center justify-between gap-2 cursor-pointer hover-elevate rounded-md px-2 py-1.5">
      <span className="flex items-center gap-2.5">
        <Checkbox checked={checked} onCheckedChange={onChange} />
        <span className="text-sm">{label}</span>
      </span>
      {count != null && <span className="text-xs text-muted-foreground">{count}</span>}
    </label>
  );
}

export default function JobFilters({ filters, setFilters, onReset }) {
  const { locations, categories } = useSiteContent();
  const companies = useCompanies();

  function toggle(key, value) {
    const arr = filters[key] || [];
    const next = arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
    setFilters({ ...filters, [key]: next });
  }

  const hasAny =
    (filters.locations?.length || 0) +
      (filters.workModes?.length || 0) +
      (filters.types?.length || 0) +
      (filters.levels?.length || 0) +
      (filters.categories?.length || 0) +
      (filters.companies?.length || 0) >
      0 ||
    (filters.duration && (filters.duration[0] !== 0 || filters.duration[1] !== 24)) ||
    (filters.salaryMax != null && filters.salaryMax < 3000000) ||
    filters.salarySpecifiedOnly === true;

  return (
    <aside className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">Filters</h3>
        {hasAny && (
          <Button variant="ghost" size="sm" onClick={onReset} className="h-7 text-xs">
            <X className="h-3 w-3 mr-1" /> Clear all
          </Button>
        )}
      </div>

      <Section title="Experience">
        <div className="px-1 py-2">
          <Slider
            value={filters.duration || [0, 24]}
            min={0}
            max={24}
            step={1}
            onValueChange={(val) => setFilters({ ...filters, duration: val })}
          />
          <div className="flex justify-between text-xs text-muted-foreground mt-2">
            <span>{(filters.duration || [0, 24])[0]} years</span>
            <span>{(filters.duration || [0, 24])[1]}+ years</span>
          </div>
        </div>
      </Section>

      <Section title="Salary">
        <div className="px-1 py-2 space-y-3">
          <Slider
            value={[filters.salaryMax != null ? filters.salaryMax : 3000000]}
            min={0}
            max={3000000}
            step={100000}
            onValueChange={(val) => setFilters({ ...filters, salaryMax: val[0] })}
          />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Up to ₹{((filters.salaryMax != null ? filters.salaryMax : 3000000)).toLocaleString("en-IN")}</span>
            <span>₹30,00,000</span>
          </div>
          <ToggleRow
            checked={!!filters.salarySpecifiedOnly}
            onChange={(v) => setFilters({ ...filters, salarySpecifiedOnly: !!v })}
            label="Salary specified only"
          />
        </div>
      </Section>

      <Section title="Work mode">
        {formats.map((m) => (
          <ToggleRow
            key={m}
            checked={(filters.workModes || []).includes(m)}
            onChange={() => toggle("workModes", m)}
            label={m}
          />
        ))}
      </Section>

      <Section title="Experience level">
        {levels.map((m) => (
          <ToggleRow
            key={m}
            checked={(filters.levels || []).includes(m)}
            onChange={() => toggle("levels", m)}
            label={m}
          />
        ))}
      </Section>

      <Section title="Opportunity type">
        {types.map((m) => (
          <ToggleRow
            key={m}
            checked={(filters.types || []).includes(m)}
            onChange={() => toggle("types", m)}
            label={m}
          />
        ))}
      </Section>

      <Section title="Location" defaultOpen={false}>
        <div className="max-h-56 overflow-y-auto pr-1">
          {locations.map((l) => (
            <ToggleRow
              key={l}
              checked={(filters.locations || []).includes(l)}
              onChange={() => toggle("locations", l)}
              label={l}
            />
          ))}
        </div>
      </Section>

      <Section title="Category" defaultOpen={false}>
        {categories.map((c) => (
          <ToggleRow
            key={c.id}
            checked={(filters.categories || []).includes(c.id)}
            onChange={() => toggle("categories", c.id)}
            label={c.name}
          />
        ))}
      </Section>

      <Section title="Company" defaultOpen={false}>
        <div className="max-h-56 overflow-y-auto pr-1">
          {companies.slice(0, 12).map((c) => (
            <ToggleRow
              key={c.id}
              checked={(filters.companies || []).includes(c.id)}
              onChange={() => toggle("companies", c.id)}
              label={c.name}
            />
          ))}
        </div>
      </Section>
    </aside>
  );
}
