import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// Format a course price in INR. Courses can be free (0). When min === max,
// just one price is shown. Otherwise a range. Lakhs formatting is dropped
// because course prices are typically a few thousand rupees.
export function formatPrice(min, max, currency = "INR") {
  if (min == null && max == null) return "Free";
  if (!min && !max) return "Free";
  const fmt = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  });
  if (min && max && min !== max) return `${fmt.format(min)} – ${fmt.format(max)}`;
  return fmt.format(min || max);
}

// Backwards-compatible alias used by older code paths.
export const formatSalary = formatPrice;

export function formatDuration(weeks) {
  if (!weeks) return "";
  if (weeks === 1) return "1 week";
  if (weeks < 8) return `${weeks} weeks`;
  if (weeks % 4 === 0) return `${weeks / 4} months`;
  return `${weeks} weeks`;
}

export function formatDate(dateString) {
  if (!dateString) return "";
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now - date);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 30) return `${diffDays} days ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
}

export function slugify(text) {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");
}
