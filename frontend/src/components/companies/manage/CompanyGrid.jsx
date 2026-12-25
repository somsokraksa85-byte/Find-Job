import React from "react";
import { Briefcase, Mail, MapPin, Users } from "lucide-react";
import CompanyLogo from "@/components/companies/CompanyLogo";
import StatusBadge from "@/components/common/StatusBadge";
import { Checkbox } from "@/components/ui/checkbox";
import { COMPANY_STATUS } from "@/lib/status";
import { CompanyMenu, CompanySwitch, JobsLink, Owner } from "./CompanyParts";

const Fact = ({ icon: Icon, className = "", children }) => (
  <span className={`flex items-center gap-2 min-w-0 ${className}`}>
    <Icon className="size-4 text-slate-400 shrink-0" />
    <span className="truncate">{children}</span>
  </span>
);

const CompanyGrid = ({ companies, actions, selected, onSelect }) => (
  <div className="grid sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
    {companies.map((company) => (
      <article
        key={company.id}
        className={`min-w-0 flex flex-col bg-white border rounded-2xl p-4 transition-colors ${
          selected.has(company.id) ? "border-blue-500 ring-1 ring-blue-500" : "border-slate-200 hover:border-blue-300"
        }`}
      >
        <div className="flex items-start gap-3">
          <CompanyLogo company={company} className={`size-14 ${company.status === "approved" ? "" : "grayscale opacity-60"}`} />
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-bold text-slate-900 leading-snug line-clamp-2">{company.name}</h2>
            <p className="text-sm text-slate-500 truncate">{company.industry || "—"}</p>
          </div>
          <Checkbox
            checked={selected.has(company.id)}
            onCheckedChange={() => onSelect(company.id)}
            aria-label={`ជ្រើស ${company.name}`}
            className="mt-1"
          />
        </div>

        <div className="flex items-center gap-2 mt-3 min-w-0">
          <StatusBadge map={COMPANY_STATUS} status={company.status} />
          <Owner company={company} />
        </div>

        {company.description && <p className="mt-3 text-sm text-slate-600 leading-relaxed line-clamp-2">{company.description}</p>}

        <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 my-4 text-sm text-slate-600">
          <Fact icon={MapPin}>{company.city || company.province || "—"}</Fact>
          <Fact icon={Users}>{company.company_size ? `${company.company_size} នាក់` : "—"}</Fact>
          <Fact icon={Mail} className="col-span-2">
            {company.email || company.user?.email || "—"}
          </Fact>
        </div>

        <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
          <Fact icon={Briefcase}>
            <JobsLink company={company}>ការងារ</JobsLink>
          </Fact>
          <span className="flex items-center gap-2">
            <CompanySwitch company={company} actions={actions} />
            <CompanyMenu company={company} actions={actions} />
          </span>
        </div>
      </article>
    ))}
  </div>
);

export default CompanyGrid;
