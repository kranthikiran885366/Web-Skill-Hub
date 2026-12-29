import { defineConfig } from "vite";
import { loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";

const rawPort = process.env.PORT || "5173";

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

const basePath = process.env.BASE_PATH || "/";

const env = loadEnv(process.env.NODE_ENV || "development", path.resolve(import.meta.dirname, "../.."), "");
const apiProxyTarget = env.VITE_API_PROXY_TARGET || env.API_PUBLIC_URL || "http://localhost:3001";
const sitemapOrigin = (process.env.VITE_SITE_URL || env.VITE_SITE_URL || "https://web-skill-hub.mallela9384.workers.dev").replace(/\/+$/, "");
const configuredSitemapApiUrl = process.env.VITE_API_URL || env.VITE_API_URL || "";
const sitemapApiUrl = (/^https?:\/\//i.test(configuredSitemapApiUrl) ? configuredSitemapApiUrl : "https://web-skill-hub.onrender.com/api").replace(/\/+$/, "");

function escapeXml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&apos;",
  })[character]);
}

async function fetchSitemapCollection(endpoint, key) {
  try {
    const response = await fetch(`${sitemapApiUrl}${endpoint}`, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data[key]) ? data[key] : [];
  } catch {
    return [];
  }
}

async function fetchSitemapJobs() {
  const jobs = [];
  let page = 1;
  let pages = 1;
  try {
    while (page <= pages && page <= 900) {
      const response = await fetch(`${sitemapApiUrl}/jobs?page=${page}&limit=50`, { signal: AbortSignal.timeout(8000) });
      if (!response.ok) break;
      const data = await response.json();
      if (Array.isArray(data.jobs)) jobs.push(...data.jobs);
      pages = Math.max(page, Number(data.pagination?.pages) || 1);
      page += 1;
    }
  } catch {
    return jobs;
  }
  return jobs;
}

const sitemapPlugin = {
  name: "launchgrid-sitemap",
  apply: "build",
  async generateBundle() {
    const staticPages = [
      ["/", "weekly", "1.0"],
      ["/jobs", "daily", "0.9"],
      ["/companies", "weekly", "0.8"],
      ["/about", "monthly", "0.5"],
      ["/contact", "monthly", "0.4"],
      ["/employers", "monthly", "0.6"],
      ["/faq", "monthly", "0.4"],
      ["/terms", "yearly", "0.2"],
      ["/privacy", "yearly", "0.2"],
      ["/cookies", "yearly", "0.2"],
    ];
    const entries = staticPages.map(([route, changefreq, priority]) => ({
      loc: `${sitemapOrigin}${route}`,
      changefreq,
      priority,
    }));

    const [jobs, companies] = await Promise.all([
      fetchSitemapJobs(),
      fetchSitemapCollection("/companies", "companies"),
    ]);
    for (const job of jobs) {
      if (job.status === "published" && job.id) {
        entries.push({ loc: `${sitemapOrigin}/jobs/${encodeURIComponent(job.id)}`, changefreq: "weekly", priority: "0.8", lastmod: job.updatedAt || job.createdAt });
      }
    }
    for (const company of companies) {
      if (company.id) {
        entries.push({ loc: `${sitemapOrigin}/companies/${encodeURIComponent(company.id)}`, changefreq: "monthly", priority: "0.6", lastmod: company.updatedAt || company.createdAt });
      }
    }

    const xmlEntries = entries.map((entry) => {
      const lastmod = entry.lastmod ? new Date(entry.lastmod) : null;
      const lastmodTag = lastmod && !Number.isNaN(lastmod.getTime())
        ? `<lastmod>${lastmod.toISOString().slice(0, 10)}</lastmod>`
        : "";
      return `  <url><loc>${escapeXml(entry.loc)}</loc>${lastmodTag}<changefreq>${entry.changefreq}</changefreq><priority>${entry.priority}</priority></url>`;
    }).join("\n");

    this.emitFile({
      type: "asset",
      fileName: "sitemap.xml",
      source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${xmlEntries}\n</urlset>\n`,
    });
  },
};

export default defineConfig({
  base: basePath,
  plugins: [
    react(),
    tailwindcss(),
    runtimeErrorOverlay(),
    sitemapPlugin,
    ...(process.env.NODE_ENV !== "production" &&
    process.env.REPL_ID !== undefined
      ? [
          await import("@replit/vite-plugin-cartographer").then((m) =>
            m.cartographer({
              root: path.resolve(import.meta.dirname, ".."),
            }),
          ),
          await import("@replit/vite-plugin-dev-banner").then((m) =>
            m.devBanner(),
          ),
        ]
      : []),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "src"),
      "@assets": path.resolve(import.meta.dirname, "..", "..", "attached_assets"),
    },
    dedupe: ["react", "react-dom"],
  },
  root: path.resolve(import.meta.dirname),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          const normalizedId = id.replace(/\\/g, "/");
          if (!normalizedId.includes("node_modules")) return undefined;
          if (/node_modules\/(react|react-dom|scheduler)\//.test(normalizedId)) return "react-vendor";
          if (/node_modules\/(@radix-ui|cmdk)\//.test(normalizedId)) return "ui-vendor";
          if (/node_modules\/(recharts|d3-|victory-vendor)\//.test(normalizedId)) return "charts-vendor";
          if (/node_modules\/(framer-motion|motion-dom|motion-utils)\//.test(normalizedId)) return "motion-vendor";
          if (/node_modules\/@tanstack\/react-query\//.test(normalizedId)) return "query-vendor";
          if (/node_modules\/lucide-react\//.test(normalizedId)) return "lucide-vendor";
          if (/node_modules\/react-icons\//.test(normalizedId)) return "react-icons-vendor";
          if (/node_modules\/(wouter|react-hook-form|@hookform)\//.test(normalizedId)) return "forms-vendor";
          if (/node_modules\/(zod|date-fns|clsx|tailwind-merge)\//.test(normalizedId)) return "utils-vendor";
          return "vendor";
        },
      },
    },
  },
  server: {
    port,
    strictPort: true,
    host: "0.0.0.0",
    allowedHosts: true,
    proxy: {
      "/api": {
        target: apiProxyTarget,
        changeOrigin: true,
      },
    },
    fs: {
      strict: true,
    },
  },
  preview: {
    port,
    host: "0.0.0.0",
    allowedHosts: true,
    proxy: {
      "/api": {
        target: apiProxyTarget,
        changeOrigin: true,
      },
    },
  },
});
