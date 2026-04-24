export default function CompanyLogo({ company, size = "md", className = "" }) {
  const sizes = {
    sm: "h-9 w-9 text-sm rounded-md",
    md: "h-12 w-12 text-base rounded-lg",
    lg: "h-16 w-16 text-xl rounded-xl",
    xl: "h-20 w-20 text-2xl rounded-2xl",
  };
  if (!company) {
    return <div className={`${sizes[size]} ${className} bg-muted grid place-items-center font-bold text-muted-foreground`}>?</div>;
  }
  return (
    <div className={`${sizes[size]} ${className} ${company.color || "bg-zinc-700"} text-white grid place-items-center font-bold shadow-sm flex-shrink-0`}>
      {company.logo || company.name?.[0]}
    </div>
  );
}
