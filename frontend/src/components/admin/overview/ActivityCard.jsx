import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, Building2, FileText, UserRound } from "lucide-react";
import StatusBadge from "@/components/common/StatusBadge";
import { timeAgo } from "@/lib/date";
import { APPLICATION_STATUS, COMPANY_STATUS, JOB_STATUS, ROLE_LABEL, USER_STATUS } from "@/lib/status";
import Panel from "@/components/overview/Panel";
import Segments from "@/components/common/Segments";

const TYPES = {
  applications: { label: "ពាក្យសុំ", icon: FileText, color: "bg-pink-100 text-pink-700", status: APPLICATION_STATUS },
  jobs: { label: "ការងារ", icon: Briefcase, color: "bg-sky-100 text-sky-700", status: JOB_STATUS },
  companies: { label: "ក្រុមហ៊ុន", icon: Building2, color: "bg-emerald-100 text-emerald-700", status: COMPANY_STATUS },
  users: { label: "អ្នកប្រើ", icon: UserRound, color: "bg-violet-100 text-violet-700", status: USER_STATUS },
};
const TABS = [{ value: "all", label: "ទាំងអស់" }, ...Object.entries(TYPES).map(([value, { label }]) => ({ value, label }))];

/** The newest things on the site, all together or one kind at a time */
const ActivityCard = ({ recent }) => {
  const [tab, setTab] = useState("all");
  const rows = Object.keys(TYPES)
    .filter((type) => tab === "all" || tab === type)
    .flatMap((type) => recent[type].map((item) => ({ ...item, type })))
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .slice(0, 8);

  return (
    <Panel
      title="សកម្មភាពថ្មីៗ"
      action={<Segments label="ជ្រើសប្រភេទសកម្មភាព" options={TABS} value={tab} onChange={setTab} />}
    >
      {rows.length === 0 ? (
        <p className="py-10 text-center text-sm text-slate-500">មិនទាន់មានសកម្មភាព</p>
      ) : (
        <ul className="divide-y divide-slate-100 -mb-2">
          {rows.map((row) => {
            const { icon: Icon, color, status, label } = TYPES[row.type];
            return (
              <li key={`${row.type}-${row.id}`}>
                <Link
                  to={`/admin/${row.type}`}
                  className="flex items-center gap-3 py-3 px-2 -mx-2 rounded-xl hover:bg-slate-50 transition-colors"
                >
                  <span className={`size-10 rounded-xl flex items-center justify-center shrink-0 ${color}`}>
                    <Icon className="size-[18px]" aria-label={label} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-slate-900 truncate">{row.title || "—"}</span>
                    <span className="block text-sm text-slate-500 truncate">
                      {row.role ? `${ROLE_LABEL[row.role]} · ${row.note}` : row.note}
                    </span>
                  </span>
                  <StatusBadge map={status} status={row.status} />
                  <span className="hidden sm:block w-24 text-right text-sm text-slate-500 whitespace-nowrap">{timeAgo(row.at)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
};

export default ActivityCard;
