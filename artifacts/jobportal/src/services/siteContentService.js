import { useEffect, useState } from "react";
import { defaultSiteContent, mergeSiteContent } from "@/data/siteContent.js";
import { getAuthToken } from "./authService.js";

const API_URL = import.meta.env.VITE_API_URL || "/api";
let siteContent = mergeSiteContent({});
let pendingLoad = null;
let lastLoadedAt = 0;

function publishContent(next) {
  siteContent = mergeSiteContent(next);
  window.dispatchEvent(new CustomEvent("jobportal:site-content", { detail: siteContent }));
  return siteContent;
}

export function getSiteContent() {
  return siteContent;
}

export async function loadSiteContent(force = false) {
  if (!force && pendingLoad) return pendingLoad;
  if (!force && Date.now() - lastLoadedAt < 15000) return siteContent;

  pendingLoad = (async () => {
    try {
      const response = await fetch(`${API_URL}/site-content`);
      if (!response.ok) return siteContent;
      const { content } = await response.json();
      lastLoadedAt = Date.now();
      return publishContent(content || {});
    } catch {
      return siteContent;
    } finally {
      pendingLoad = null;
    }
  })();
  return pendingLoad;
}

export async function saveSiteContent(content) {
  const token = getAuthToken();
  const response = await fetch(`${API_URL}/admin/site-content`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ content }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload?.error?.message || "Could not save site content.");
  lastLoadedAt = Date.now();
  return publishContent(payload.content || content);
}

export function useSiteContent() {
  const [content, setContent] = useState(getSiteContent);

  useEffect(() => {
    let active = true;
    const update = (event) => setContent(event.detail || getSiteContent());
    window.addEventListener("jobportal:site-content", update);
    loadSiteContent().then((next) => { if (active) setContent(next); });
    return () => {
      active = false;
      window.removeEventListener("jobportal:site-content", update);
    };
  }, []);

  return content || defaultSiteContent;
}