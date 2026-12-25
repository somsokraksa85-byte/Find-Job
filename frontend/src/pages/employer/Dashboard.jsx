import React from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, Briefcase, CalendarClock, FilePen, FileText, Heart, Inbox, Mail, Plus, Star } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useOverview } from "../../hooks/useOverview";
import { employerOverview } from "../../services/api";
import ErrorState from "../../components/common/ErrorState";
import ListSkeleton from "../../components/common/ListSkeleton";
import ApplicantsCard from "../../components/employer/overview/ApplicantsCard";
import CompanyCard from "../../components/employer/overview/CompanyCard";
import ReviewsCard from "../../components/employer/overview/ReviewsCard";
import BarList from "../../components/overview/BarList";
import KpiCard from "../../components/overview/KpiCard";
import OverviewTools from "../../components/overview/OverviewTools";
import Panel from "../../components/overview/Panel";
import TodoStrip from "../../components/overview/TodoStrip";
import TrendCard from "../../components/overview/TrendCard";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { lastDay } from "@/lib/jobs";
import { APPLICATION_STATUS } from "@/lib/status";

const KPIS = [
  { key: "applications", label: "ពាក្យសុំ", icon: FileText, to: "/employer/applications" },
  { key: "jobs", label: "ការងារ", icon: Briefcase, to: "/employer/jobs" },
  { key: "followers", label: "អ្នកតាមដាន", icon: Heart },
  { key: "reviews", label: "ការវាយតម្លៃ", icon: Star, to: "/employer/reviews" },
];
const METRICS = KPIS.map(({ key, label }) => ({ value: key, label }));

const TASKS = [
  { key: "applications", label: "ពាក្យសុំរង់ចាំពិនិត្យ", icon: Inbox, to: "/employer/applications?show=pending" },
  { key: "messages", label: "សារមិនទាន់អាន", icon: Mail, to: "/employer/messages" },
  { key: "expiring_jobs", label: "ការងារជិតផុតកំណត់", icon: CalendarClock, to: "/employer/jobs?show=expiring" },
  { key: "drafts", label: "ការងារព្រាង", icon: FilePen, to: "/employer/jobs?show=draft" },
];

const SECTIONS = {
  todo: "ការងារត្រូវធ្វើ",
  trend: "ក្រាហ្វិកប្រចាំថ្ងៃ",
  statuses: "ដំណាក់កាលពាក្យសុំ",
  applicants: "បេក្ខជនថ្មីៗ",
  company: "ក្រុមហ៊ុនរបស់ខ្ញុំ",
  jobs: "ការងារពេញនិយម",
  reviews: "ការវាយតម្លៃ",
};

// Why jobs of this company are not on the website
const NOTICES = {
  none: ["អ្នកមិនទាន់មានព័ត៌មានក្រុមហ៊ុនទេ", "សូមបំពេញព័ត៌មានក្រុមហ៊ុន ដើម្បីអាចប្រកាសការងារបាន។"],
  pending: ["ក្រុមហ៊ុនរបស់អ្នកកំពុងរង់ចាំការអនុម័ត", "អ្នកអាចប្រកាសការងារបាន បន្ទាប់ពីអ្នកគ្រប់គ្រងអនុម័ត។"],
  rejected: ["ក្រុមហ៊ុនរបស់អ្នកមិនត្រូវបានអនុម័តទេ", "សូមពិនិត្យព័ត៌មានក្រុមហ៊ុន ហើយទាក់ទងអ្នកគ្រប់គ្រង។"],
  suspended: ["ក្រុមហ៊ុនរបស់អ្នកត្រូវបានផ្អាក", "ការងាររបស់អ្នកមិនបង្ហាញលើគេហទំព័រទេ។ សូមទាក់ទងអ្នកគ្រប់គ្រង។"],
};

const shortDate = (date) => {
  const [year, month, day] = date.split("-");
  return `${Number(day)}/${Number(month)}/${year}`;
};

const EmployerDashboard = () => {
  const { user } = useAuth();
  const overview = useOverview("employer-overview", employerOverview.get);
  const { data, error, load, shows } = overview;

  if (error && !data) return <ErrorState message="មិនអាចទាញយកទិន្នន័យបានទេ" onRetry={load} />;
  if (!data) return <ListSkeleton />;

  const { company } = data;
  const notice = NOTICES[company?.status || "none"];

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-slate-900 truncate">សួស្តី {user?.name}</h1>
          <p className="text-sm text-slate-500 mt-1">
            {company && `${company.name} · `}ការងារកំពុងបើកទទួល {data.open_jobs} កន្លែង
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <OverviewTools overview={overview} sections={SECTIONS} columns={KPIS} />
          <Button asChild className="h-10 px-4 rounded-xl font-semibold">
            <Link to="/employer/post-job">
              <Plus /> ប្រកាសការងារ
            </Link>
          </Button>
        </div>
      </div>

      {notice && (
        <Alert className="border-amber-200 bg-amber-50 text-amber-900">
          <AlertTriangle />
          <AlertTitle className="font-bold">{notice[0]}</AlertTitle>
          <AlertDescription className="text-amber-900">
            <span>
              {notice[1]}{" "}
              <Link to="/employer/company" className="font-semibold underline">
                ព័ត៌មានក្រុមហ៊ុន
              </Link>
            </span>
          </AlertDescription>
        </Alert>
      )}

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

      {/* Cards grow to fill the row when a neighbour is hidden */}
      {(shows("trend") || shows("statuses")) && (
        <div className="flex flex-col xl:flex-row gap-4 md:gap-6">
          {shows("trend") && (
            <TrendCard className="flex-[2]" metrics={METRICS} series={data.series} totals={data.totals} days={data.days} />
          )}
          {shows("statuses") && (
            <Panel className="flex-1" title="ដំណាក់កាលពាក្យសុំ" note="ពាក្យសុំទាំងអស់" to="/employer/applications">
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

      {(shows("applicants") || shows("company")) && (
        <div className="flex flex-col xl:flex-row gap-4 md:gap-6">
          {shows("applicants") && <ApplicantsCard className="flex-[2]" items={data.applicants} onChanged={load} />}
          {shows("company") && <CompanyCard className="flex-1" company={company} />}
        </div>
      )}

      {(shows("jobs") || shows("reviews")) && (
        <div className="flex flex-col xl:flex-row gap-4 md:gap-6">
          {shows("jobs") && (
            <Panel className="flex-[2]" title="ការងារពេញនិយម" note="ការងារកំពុងបើកទទួល តាមចំនួនពាក្យសុំ" to="/employer/jobs">
              {data.top_jobs.length === 0 ? (
                <p className="py-10 text-center text-sm text-slate-500">មិនមានការងារកំពុងបើកទទួលទេ</p>
              ) : (
                <ul className="divide-y divide-slate-100 -my-3">
                  {data.top_jobs.map((job) => (
                    <li key={job.id} className="flex items-center gap-4 py-3">
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/employer/jobs/${job.id}/edit`}
                          className="block font-semibold text-slate-900 truncate hover:text-blue-600"
                        >
                          {job.title}
                        </Link>
                        <p className="text-sm text-slate-500">
                          {job.deadline ? `ផុតកំណត់ ${shortDate(lastDay(job))}` : "គ្មានថ្ងៃផុតកំណត់"}
                        </p>
                      </div>
                      <Link
                        to={`/employer/applications?q=${encodeURIComponent(job.title)}`}
                        className="text-sm text-slate-500 whitespace-nowrap hover:text-blue-600"
                      >
                        <b className="text-slate-900">{job.applications_count}</b> ពាក្យសុំ
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
          )}
          {shows("reviews") && (
            <ReviewsCard className="flex-1" rating={data.rating} total={data.totals.reviews.total} items={data.reviews} />
          )}
        </div>
      )}
    </div>
  );
};

export default EmployerDashboard;
