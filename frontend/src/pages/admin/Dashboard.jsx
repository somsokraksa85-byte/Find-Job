import React from "react";
import { Link } from "react-router-dom";
import { Briefcase, Building2, CalendarClock, FileText, Flag, Mail, Plus, UserPlus, Users } from "lucide-react";
import { adminOverview } from "../../services/api";
import { useOverview } from "../../hooks/useOverview";
import ErrorState from "../../components/common/ErrorState";
import ListSkeleton from "../../components/common/ListSkeleton";
import ActivityCard from "../../components/admin/overview/ActivityCard";
import BarList from "../../components/overview/BarList";
import CompanyLogo from "../../components/companies/CompanyLogo";
import KpiCard from "../../components/overview/KpiCard";
import Panel from "../../components/overview/Panel";
import PendingCompanies from "../../components/admin/overview/PendingCompanies";
import OverviewTools from "../../components/overview/OverviewTools";
import TodoStrip from "../../components/overview/TodoStrip";
import TrendCard from "../../components/overview/TrendCard";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { categoryStyle } from "@/lib/categoryIcons";
import { APPLICATION_STATUS } from "@/lib/status";

const KPIS = [
  { key: "users", label: "អ្នកប្រើប្រាស់", icon: Users, to: "/admin/users" },
  { key: "companies", label: "ក្រុមហ៊ុន", icon: Building2, to: "/admin/companies" },
  { key: "jobs", label: "ការងារ", icon: Briefcase, to: "/admin/jobs" },
  { key: "applications", label: "ពាក្យសុំ", icon: FileText, to: "/admin/applications" },
];

const TASKS = [
  { key: "companies", label: "ក្រុមហ៊ុនរង់ចាំអនុម័ត", icon: Building2, to: "/admin/companies?show=pending" },
  { key: "contacts", label: "សារមិនទាន់អាន", icon: Mail, to: "/admin/messages" },
  { key: "reports", label: "របាយការណ៍ថ្មី", icon: Flag, to: "/admin/reports" },
  { key: "expiring_jobs", label: "ការងារជិតផុតកំណត់", icon: CalendarClock, to: "/admin/jobs?show=expiring" },
];

const METRICS = [
  { value: "applications", label: "ពាក្យសុំ" },
  { value: "users", label: "អ្នកប្រើ" },
  { value: "jobs", label: "ការងារ" },
  { value: "companies", label: "ក្រុមហ៊ុន" },
];

const SECTIONS = {
  todo: "ការងារត្រូវធ្វើ",
  trend: "ក្រាហ្វិកប្រចាំថ្ងៃ",
  statuses: "ដំណាក់កាលពាក្យសុំ",
  categories: "ការងារតាមប្រភេទ",
  companies: "ក្រុមហ៊ុនសកម្ម",
  activity: "សកម្មភាពថ្មីៗ",
};

const AdminDashboard = () => {
  const overview = useOverview("admin-overview", adminOverview.get);
  const { data, error, load, shows } = overview;

  if (error && !data) return <ErrorState message="មិនអាចទាញយកទិន្នន័យបានទេ" onRetry={load} />;
  if (!data) return <ListSkeleton />;

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">ទិដ្ឋភាពទូទៅ</h1>
          <p className="text-sm text-slate-500 mt-1">
            ការងារកំពុងបើកទទួល {data.open_jobs} កន្លែង
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <OverviewTools overview={overview} sections={SECTIONS} columns={KPIS} />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="h-10 px-4 rounded-xl font-semibold">
                <Plus /> បង្កើតថ្មី
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52 p-2 rounded-2xl">
              {[
                ["/admin/jobs", Briefcase, "ការងារ"],
                ["/admin/companies", Building2, "ក្រុមហ៊ុន"],
                ["/admin/users", UserPlus, "អ្នកប្រើ"],
              ].map(([to, Icon, label]) => (
                <DropdownMenuItem key={to} asChild className="px-3 py-2.5 gap-3 cursor-pointer">
                  <Link to={to} state={{ create: true }}>
                    <Icon /> {label}
                  </Link>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4">
        {KPIS.map(({ key, ...kpi }) => (
          <KpiCard
            key={key}
            {...kpi}
            totals={data.totals[key]}
            values={data.series.map((day) => day[key])}
            days={data.days}
          />
        ))}
      </div>

      {shows("todo") && <TodoStrip tasks={TASKS} todo={data.todo} />}
      {data.pending_companies.length > 0 && <PendingCompanies items={data.pending_companies} onDone={load} />}

      {/* Cards grow to fill the row when a neighbour is hidden */}
      {(shows("trend") || shows("statuses")) && (
        <div className="flex flex-col xl:flex-row gap-4 md:gap-6">
          {shows("trend") && (
            <TrendCard className="flex-[2]" metrics={METRICS} series={data.series} totals={data.totals} days={data.days} />
          )}
          {shows("statuses") && (
            <Panel className="flex-1" title="ដំណាក់កាលពាក្យសុំ" note="ពាក្យសុំទាំងអស់" to="/admin/applications">
              <BarList
                empty="មិនទាន់មានពាក្យសុំ"
                items={Object.entries(APPLICATION_STATUS).map(([status, { label }]) => ({
                  key: status,
                  label,
                  value: data.application_statuses[status] || 0,
                }))}
              />
            </Panel>
          )}
        </div>
      )}

      {(shows("categories") || shows("companies")) && (
        <div className="flex flex-col xl:flex-row gap-4 md:gap-6">
          {shows("categories") && (
            <Panel className="flex-1" title="ការងារតាមប្រភេទ" note="ការងារកំពុងបើកទទួល" to="/admin/jobs">
              <BarList
                empty="មិនទាន់មានការងារ"
                items={data.categories.map((category) => {
                  const { icon: Icon, className } = categoryStyle(category.slug);
                  return {
                    key: category.id,
                    label: category.name,
                    value: category.jobs_count,
                    icon: (
                      <span className={`size-9 rounded-xl flex items-center justify-center shrink-0 ${className}`}>
                        <Icon className="size-4" />
                      </span>
                    ),
                  };
                })}
              />
            </Panel>
          )}
          {shows("companies") && (
            <Panel className="flex-1" title="ក្រុមហ៊ុនសកម្ម" note="តាមចំនួនពាក្យសុំ និងការងារ" to="/admin/companies">
              <ul className="divide-y divide-slate-100 -my-2.5">
                {data.top_companies.map((company) => (
                  <li key={company.id} className="flex items-center gap-3 py-2.5">
                    <CompanyLogo company={company} />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-slate-900 truncate">{company.name}</p>
                      <p className="text-sm text-slate-500 truncate">{company.industry || "—"}</p>
                    </div>
                    <p className="text-right text-sm text-slate-500 whitespace-nowrap">
                      <b className="text-slate-900">{company.applications_count}</b> ពាក្យសុំ
                      <br />
                      <b className="text-slate-900">{company.jobs_count}</b> ការងារ
                    </p>
                  </li>
                ))}
              </ul>
            </Panel>
          )}
        </div>
      )}

      {shows("activity") && <ActivityCard recent={data.recent} />}
    </div>
  );
};

export default AdminDashboard;
