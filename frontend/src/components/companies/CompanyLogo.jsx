import React, { useState } from "react";
import { Building2 } from "lucide-react";

const CompanyLogo = ({ company, className = "size-10" }) => {
  const [broken, setBroken] = useState(null);
  const src = company.logo_url;
  return (
    <span className={`${className} rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0`}>
      {src && broken !== src ? (
        <img src={src} alt="" loading="lazy" onError={() => setBroken(src)} className="w-full h-full object-contain" />
      ) : (
        <Building2 className="size-5 text-slate-400" />
      )}
    </span>
  );
};

export default CompanyLogo;
