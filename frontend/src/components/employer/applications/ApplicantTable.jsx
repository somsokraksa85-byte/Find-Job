import React from "react";
import { CalendarClock, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { timeAgo } from "@/lib/date";
import { interviewTime, isAhead, nextInterview } from "@/lib/interviews";
import { Applicant, Marks, MessageButton, StageSelect, StarButton } from "./ApplicantParts";

const ApplicantTable = ({ list, actions, selected, onSelect, onSelectAll }) => {
  const chosen = list.filter((app) => selected.has(app.id)).length;
  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-slate-50 hover:bg-slate-50 [&_th]:h-11 [&_th]:text-slate-500">
            <TableHead className="w-12 pl-5">
              <Checkbox
                checked={chosen === list.length ? true : chosen ? "indeterminate" : false}
                onCheckedChange={(checked) => onSelectAll(checked === true)}
                aria-label="ជ្រើសទាំងអស់ក្នុងទំព័រនេះ"
              />
            </TableHead>
            <TableHead>បេក្ខជន</TableHead>
            <TableHead>ការងារ</TableHead>
            <TableHead className="hidden 2xl:table-cell">ឯកសារ</TableHead>
            <TableHead>ស្ថានភាព</TableHead>
            <TableHead className="w-36" aria-label="ជម្រើស" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {list.map((app) => {
            const interview = nextInterview(app);
            return (
              <TableRow key={app.id} data-state={selected.has(app.id) ? "selected" : undefined} className="[&_td]:py-3">
                <TableCell className="pl-5">
                  <Checkbox checked={selected.has(app.id)} onCheckedChange={() => onSelect(app.id)} aria-label={`ជ្រើស ${app.user?.name}`} />
                </TableCell>
                <TableCell className="max-w-64">
                  <Applicant app={app} onOpen={actions.open}>
                    <p className="text-sm text-slate-500 truncate">{app.user?.phone || app.user?.email}</p>
                  </Applicant>
                </TableCell>
                <TableCell className="max-w-60">
                  <p className="font-medium text-slate-800 truncate">{app.job?.title}</p>
                  {isAhead(interview) ? (
                    <p className="flex items-center gap-1.5 mt-0.5 text-sm font-semibold text-violet-800">
                      <CalendarClock className="size-4 shrink-0" /> <span className="truncate">{interviewTime(interview)}</span>
                    </p>
                  ) : (
                    <p className="mt-0.5 text-sm text-slate-500">ដាក់ពាក្យ {timeAgo(app.applied_at)}</p>
                  )}
                </TableCell>
                <TableCell className="hidden 2xl:table-cell whitespace-normal">
                  <Marks app={app} />
                </TableCell>
                <TableCell>
                  <StageSelect app={app} actions={actions} className="w-40" />
                </TableCell>
                <TableCell className="pr-4">
                  <div className="flex justify-end gap-1">
                    <StarButton app={app} actions={actions} />
                    <MessageButton app={app} />
                    <Button variant="outline" className="size-10 rounded-xl" aria-label={`មើល ${app.user?.name}`} title="មើល" onClick={() => actions.open(app)}>
                      <Eye />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
};

export default ApplicantTable;
