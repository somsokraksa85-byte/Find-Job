import React from "react";
import CompanyLogo from "@/components/companies/CompanyLogo";
import StatusBadge from "@/components/common/StatusBadge";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { COMPANY_STATUS } from "@/lib/status";
import { CompanyMenu, CompanySwitch, JobsLink, Owner } from "./CompanyParts";

const CompanyTable = ({ companies, actions, selected, onSelect, onSelectAll }) => {
  const chosen = companies.filter((company) => selected.has(company.id)).length;
  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-slate-50 hover:bg-slate-50 [&_th]:h-11 [&_th]:text-slate-500">
            <TableHead className="w-12 pl-5">
              <Checkbox
                checked={chosen === companies.length ? true : chosen ? "indeterminate" : false}
                onCheckedChange={(checked) => onSelectAll(checked === true)}
                aria-label="ជ្រើសទាំងអស់ក្នុងទំព័រនេះ"
              />
            </TableHead>
            <TableHead>ក្រុមហ៊ុន</TableHead>
            <TableHead className="hidden 2xl:table-cell">ទំនាក់ទំនង</TableHead>
            <TableHead>ទីតាំង</TableHead>
            <TableHead className="hidden 2xl:table-cell">ម្ចាស់គណនី</TableHead>
            <TableHead>ការងារ</TableHead>
            <TableHead>ស្ថានភាព</TableHead>
            <TableHead>បង្ហាញ / លាក់</TableHead>
            <TableHead className="w-14" aria-label="ជម្រើស" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {companies.map((company) => (
            <TableRow key={company.id} data-state={selected.has(company.id) ? "selected" : undefined} className="[&_td]:py-3">
              <TableCell className="pl-5">
                <Checkbox
                  checked={selected.has(company.id)}
                  onCheckedChange={() => onSelect(company.id)}
                  aria-label={`ជ្រើស ${company.name}`}
                />
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-3 min-w-48 max-w-72">
                  <CompanyLogo company={company} className="size-11" />
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">{company.name}</p>
                    <p className="text-sm text-slate-500 truncate">{company.industry || "—"}</p>
                  </div>
                </div>
              </TableCell>
              <TableCell className="hidden 2xl:table-cell">
                <p className="max-w-56 truncate text-sm text-slate-700">{company.email || company.user?.email || "—"}</p>
                {company.phone && <p className="text-xs text-slate-500 mt-0.5">{company.phone}</p>}
              </TableCell>
              <TableCell>
                <p className="text-sm text-slate-700">{company.city || company.province || "—"}</p>
                {company.company_size && <p className="text-xs text-slate-500 mt-0.5">{company.company_size} នាក់</p>}
              </TableCell>
              <TableCell className="hidden 2xl:table-cell max-w-44">
                <Owner company={company} />
              </TableCell>
              <TableCell>
                <JobsLink company={company} />
              </TableCell>
              <TableCell>
                <StatusBadge map={COMPANY_STATUS} status={company.status} />
              </TableCell>
              <TableCell>
                <CompanySwitch company={company} actions={actions} />
              </TableCell>
              <TableCell className="pr-3 text-right">
                <CompanyMenu company={company} actions={actions} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default CompanyTable;
