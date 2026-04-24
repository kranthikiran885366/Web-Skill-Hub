import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatSalary(min, max, currency = "INR") {
  const formatter = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: currency,
    maximumFractionDigits: 0,
  });

  if (min && max) {
    // Show in Lakhs if INR and large enough
    if (currency === "INR" && min >= 100000) {
      return `₹${min / 100000}L - ₹${max / 100000}L`;
    }
    return `${formatter.format(min)} - ${formatter.format(max)}`;
  } else if (min) {
    if (currency === "INR" && min >= 100000) {
      return `₹${min / 100000}L+`;
    }
    return `${formatter.format(min)}+`;
  }
  return "Not disclosed";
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
