export default function CompanyLogo({ company, size = "md", className = "" }) {
  const sizes = {
    sm: "h-9 w-9 text-sm rounded-md",
    md: "h-12 w-12 text-base rounded-lg",
    lg: "h-16 w-16 text-xl rounded-xl",
    xl: "h-20 w-20 text-2xl rounded-2xl",
  };

  if (!company) {
    return (
      <div className={`${sizes[size]} ${className} bg-muted grid place-items-center font-bold text-muted-foreground flex-shrink-0`}>
        ?
      </div>
    );
  }

  const knownDomains = {
    Google: "google.com",
    Microsoft: "microsoft.com",
    Amazon: "amazon.com",
    IBM: "ibm.com",
    Adobe: "adobe.com",
    Atlassian: "atlassian.com",
    Infosys: "infosys.com",
    Wipro: "wipro.com",
    Zoho: "zoho.com",
    Freshworks: "freshworks.com",
    Razorpay: "razorpay.com",
    PhonePe: "phonepe.com",
    Groww: "groww.in",
    "Tata Consultancy Services": "tcs.com",
    "HDFC Bank": "hdfcbank.com",
    Unilever: "unilever.com",
  };
  const logoSource = company.logo && (company.logo.startsWith("http") || company.logo.startsWith("/") || company.logo.startsWith("data:"))
    ? company.logo
    : company.logoUrl || (company.website ? `https://www.google.com/s2/favicons?domain=${encodeURIComponent(company.website)}&sz=128` : knownDomains[company.name] ? `https://www.google.com/s2/favicons?domain=${knownDomains[company.name]}&sz=128` : null);

  if (logoSource) {
    return (
      <div className={`${sizes[size]} ${className} bg-white border border-border grid place-items-center overflow-hidden flex-shrink-0`}>
        <img
          src={logoSource}
          alt={company.name}
          className="w-full h-full object-contain p-1"
          onError={(e) => {
            e.currentTarget.style.display = "none";
            e.currentTarget.nextSibling.style.display = "flex";
          }}
        />
        <span
          style={{ display: "none" }}
          className={`w-full h-full ${company.color || "bg-zinc-700"} text-white grid place-items-center font-bold`}
        >
          {company.name?.[0] || "?"}
        </span>
      </div>
    );
  }

  return (
    <div className={`${sizes[size]} ${className} ${company.color || "bg-zinc-700"} text-white grid place-items-center font-bold shadow-sm flex-shrink-0`}>
      {company.logo?.length === 1 ? company.logo : company.name?.[0] || "?"}
    </div>
  );
}
