import { useEffect } from "react";

const SITE_ORIGIN = (import.meta.env.VITE_SITE_URL || "https://web-skill-hub.mallela9384.workers.dev").replace(/\/+$/, "");
const DEFAULT_IMAGE = `${SITE_ORIGIN}/opengraph.jpg`;

function setMeta(attribute, key, value) {
  if (!value) return;
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", value);
}

export default function SeoHead({
  title,
  description,
  path,
  noIndex = false,
  image = DEFAULT_IMAGE,
  type = "website",
  jsonLd,
}) {
  useEffect(() => {
    const pathname = path || window.location.pathname;
    const canonical = new URL(pathname, `${SITE_ORIGIN}/`).href;
    const pageTitle = title ? `${title} | LaunchGrid` : "LaunchGrid — Jobs, Internships & Early-Career Opportunities in India";
    const pageDescription = description || "Discover jobs, internships and graduate opportunities across India. Review eligibility and apply through the employer’s official site.";

    document.title = pageTitle;
    setMeta("name", "description", pageDescription.slice(0, 300));
    setMeta("name", "robots", noIndex ? "noindex,nofollow" : "index,follow,max-image-preview:large");
    setMeta("property", "og:type", type);
    setMeta("property", "og:site_name", "LaunchGrid");
    setMeta("property", "og:title", pageTitle);
    setMeta("property", "og:description", pageDescription.slice(0, 300));
    setMeta("property", "og:url", canonical);
    setMeta("property", "og:image", image);
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", pageTitle);
    setMeta("name", "twitter:description", pageDescription.slice(0, 300));
    setMeta("name", "twitter:image", image);

    let canonicalLink = document.head.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement("link");
      canonicalLink.rel = "canonical";
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonical;

    const existingSchema = document.getElementById("launchgrid-page-schema");
    existingSchema?.remove();
    if (jsonLd) {
      const schema = document.createElement("script");
      schema.id = "launchgrid-page-schema";
      schema.type = "application/ld+json";
      schema.textContent = JSON.stringify(jsonLd).replace(/</g, "\\u003c");
      document.head.appendChild(schema);
    }
  }, [description, image, jsonLd, noIndex, path, title, type]);

  return null;
}