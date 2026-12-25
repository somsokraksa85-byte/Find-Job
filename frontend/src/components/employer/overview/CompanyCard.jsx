import React from "react";
import { Link } from "react-router-dom";
import { CircleCheck, Eye, Pencil } from "lucide-react";
import StatusBadge from "@/components/common/StatusBadge";
import CompanyLogo from "@/components/companies/CompanyLogo";
import Panel from "@/components/overview/Panel";
import { Button } from "@/components/ui/button";
import { PROFILE_FIELDS } from "@/lib/companyProfile";
import { COMPANY_STATUS } from "@/lib/status";

/** The company, how complete its page is, and what is still missing */
const CompanyCard = ({ company, className }) => {
  if (!company) {
    return (
      <Panel className={className} title="ក្រុមហ៊ុនរបស់ខ្ញុំ">
        <p className="py-6 text-center text-sm text-slate-500">អ្នកមិនទាន់មានព័ត៌មានក្រុមហ៊ុនទេ</p>
        <Button asChild className="w-full h-10 rounded-xl">
          <Link to="/employer/company">បំពេញព័ត៌មានក្រុមហ៊ុន</Link>
        </Button>
      </Panel>
    );
  }

  const percent = Math.round(((company.fields - company.missing.length) / company.fields) * 100);
  return (
    <Panel className={className} title="ក្រុមហ៊ុនរបស់ខ្ញុំ" action={<StatusBadge map={COMPANY_STATUS} status={company.status} />}>
      <div className="flex items-center gap-3">
        <CompanyLogo company={company} className="size-14" />
        <div className="min-w-0">
          <p className="font-bold text-slate-900 truncate">{company.name}</p>
          <p className="text-sm text-slate-500 truncate">{company.industry || "—"}</p>
        </div>
      </div>

      <p className="flex justify-between gap-3 mt-5 text-sm">
        <span className="text-slate-600">ព័ត៌មានបានបំពេញ</span>
        <span className="font-semibold text-slate-900">{percent}%</span>
      </p>
      <div className="h-2 mt-1.5 rounded-full bg-slate-100 overflow-hidden" aria-hidden="true">
        <div className={`h-full rounded-full ${percent === 100 ? "bg-emerald-600" : "bg-blue-600"}`} style={{ width: `${percent}%` }} />
      </div>
      {percent === 100 ? (
        <p className="flex items-center gap-2 mt-3 text-sm text-slate-600">
          <CircleCheck className="size-4 text-emerald-600 shrink-0" /> ព័ត៌មានគ្រប់គ្រាន់ហើយ
        </p>
      ) : (
        <p className="mt-3 text-sm text-slate-600">
          នៅខ្វះ៖ {company.missing.map((field) => PROFILE_FIELDS[field]).join(", ")}
        </p>
      )}

      <div className="flex flex-wrap gap-2 mt-5">
        <Button asChild variant="outline" className="flex-1 h-10 rounded-xl">
          <Link to="/employer/company">
            <Pencil /> កែប្រែ
          </Link>
        </Button>
        {company.status === "approved" && (
          <Button asChild variant="outline" className="flex-1 h-10 rounded-xl">
            <Link to={`/companies/${company.id}`}>
              <Eye /> មើលទំព័រ
            </Link>
          </Button>
        )}
      </div>
    </Panel>
  );
};

export default CompanyCard;
