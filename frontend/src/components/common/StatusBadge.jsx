import React from "react";
import { Badge } from "@/components/ui/badge";

/** <StatusBadge map={JOB_STATUS} status={job.status} /> */
const StatusBadge = ({ map, status }) => (
  <Badge
    className={`h-6 px-2.5 border-0 font-semibold ${map[status]?.className || "bg-slate-100 text-slate-700"}`}
  >
    {map[status]?.label || status}
  </Badge>
);

export default StatusBadge;
