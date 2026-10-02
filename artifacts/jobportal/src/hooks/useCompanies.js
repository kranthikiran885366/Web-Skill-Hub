import { useEffect, useState } from "react";
import { loadCompanies, getCachedCompanies } from "@/services/companyService.js";

export function useCompanies() {
  const [companies, setCompanies] = useState(() => getCachedCompanies());

  useEffect(() => {
    const refresh = () => loadCompanies().then(setCompanies);
    refresh();
    const interval = window.setInterval(refresh, 30000);

    function handler(e) {
      if (!e.detail || e.detail.key === "companies:cache") {
        setCompanies(getCachedCompanies());
      }
    }
    window.addEventListener("jobportal:storage", handler);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener("jobportal:storage", handler);
    };
  }, []);

  return companies;
}
