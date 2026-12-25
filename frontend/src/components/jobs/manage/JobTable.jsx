import React from "react";
import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import StatusBadge from "@/components/common/StatusBadge";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { jobStatus, salaryText } from "@/lib/jobs";
import { JOB_STATUS } from "@/lib/status";
import { Deadline, HiddenNote, JobImage, JobMenu, JobSwitch, JobTitle } from "./JobParts";

const JobTable = ({ jobs, actions, selected, onSelect, onSelectAll, applicationsPath }) => {
  const chosen = jobs.filter((job) => selected.has(job.id)).length;
  // Only the company itself gets these numbers
  const showsViews = Boolean(actions.view);
  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-slate-50 hover:bg-slate-50 [&_th]:h-11 [&_th]:text-slate-500">
            <TableHead className="w-12 pl-5">
              <Checkbox
                checked={chosen === jobs.length ? true : chosen ? "indeterminate" : false}
                onCheckedChange={(checked) => onSelectAll(checked === true)}
                aria-label="ជ្រើសទាំងអស់ក្នុងទំព័រនេះ"
              />
            </TableHead>
            <TableHead>ការងារ</TableHead>
            <TableHead className="hidden 2xl:table-cell">ប្រភេទ</TableHead>
            <TableHead className="hidden 2xl:table-cell">ប្រាក់ខែ</TableHead>
            {showsViews && <TableHead>អ្នកមើល</TableHead>}
            <TableHead>បេក្ខជន</TableHead>
            <TableHead>ថ្ងៃផុតកំណត់</TableHead>
            <TableHead>ស្ថានភាព</TableHead>
            <TableHead>បើក / បិទ</TableHead>
            <TableHead className="w-14" aria-label="ជម្រើស" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {jobs.map((job) => (
            <TableRow key={job.id} data-state={selected.has(job.id) ? "selected" : undefined} className="[&_td]:py-3">
              <TableCell className="pl-5">
                <Checkbox
                  checked={selected.has(job.id)}
                  onCheckedChange={() => onSelect(job.id)}
                  aria-label={`ជ្រើស ${job.title}`}
                />
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-3 min-w-52 max-w-80">
                  <JobImage job={job} />
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 font-semibold text-slate-900">
                      <JobTitle job={job} actions={actions} className="truncate" />
                      {Boolean(job.is_featured) && (
                        <Star className="size-4 shrink-0 fill-amber-400 text-amber-400" aria-label="ការងារពិសេស" />
                      )}
                    </p>
                    <p className="text-sm text-slate-500 truncate">
                      {[job.company?.name, job.location].filter(Boolean).join(" · ")}
                    </p>
                    <HiddenNote job={job} />
                  </div>
                </div>
              </TableCell>
              <TableCell className="hidden 2xl:table-cell">
                <p className="text-sm text-slate-700">{job.category?.name || "—"}</p>
                <p className="text-xs text-slate-500 mt-0.5">{job.job_type?.name}</p>
              </TableCell>
              <TableCell className="hidden 2xl:table-cell text-sm text-slate-700 tabular-nums">{salaryText(job)}</TableCell>
              {showsViews && <TableCell className="text-sm text-slate-700 tabular-nums">{job.views || 0}</TableCell>}
              <TableCell>
                <Link
                  to={`${applicationsPath}?q=${encodeURIComponent(job.title)}`}
                  className="text-sm font-semibold text-blue-600 hover:underline"
                >
                  {job.applications_count || 0} នាក់
                </Link>
                {job.steps?.pending > 0 && (
                  <span className="block mt-0.5 text-xs font-semibold text-amber-700 whitespace-nowrap">{job.steps.pending} រង់ចាំ</span>
                )}
              </TableCell>
              <TableCell>
                <Deadline job={job} />
              </TableCell>
              <TableCell>
                <StatusBadge map={JOB_STATUS} status={jobStatus(job)} />
              </TableCell>
              <TableCell>
                <JobSwitch job={job} actions={actions} />
              </TableCell>
              <TableCell className="pr-3 text-right">
                <JobMenu job={job} actions={actions} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default JobTable;
