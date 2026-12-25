import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Columns2, LayoutGrid, X } from "lucide-react";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import Pagination from "@/components/common/Pagination";
import FilterSelect from "@/components/common/manage/FilterSelect";
import JobCard from "@/components/jobs/JobCard";
import { FilterMenus, FilterSheet } from "@/components/jobs/list/FilterMenus";
import JobListItem from "@/components/jobs/list/JobListItem";
import JobPreviewPane from "@/components/jobs/list/JobPreviewPane";
import JobsHeader from "@/components/jobs/list/JobsHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { useSettings } from "@/context/SettingsContext";
import { useAppliedJobs } from "@/hooks/useAppliedJobs";
import { useSavedJobs } from "@/hooks/useSavedJobs";
import { categoryView } from "@/lib/categories";
import { SORTS, activeChoices, filterGroups, readFilters, toAddress, toRequest } from "@/lib/jobFilters";
import { categories as categoriesApi, jobs as jobsApi, jobTypes } from "@/services/api";

const VIEW_KEY = "orkas-jobs-view";
const VIEWS = [
  { value: "split", label: "បញ្ជី និងព័ត៌មានលម្អិត", icon: Columns2 },
  { value: "grid", label: "ក្រឡា", icon: LayoutGrid },
];
const gridClass = "grid sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4 md:gap-5";
const splitClass = "lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] xl:grid-cols-[27rem_minmax(0,1fr)] lg:gap-5 lg:items-start";

const readView = () => {
  try {
    return localStorage.getItem(VIEW_KEY) === "grid" ? "grid" : "split";
  } catch {
    return "split";
  }
};

const Jobs = () => {
  const { jobs_per_page: perPage, loaded: settingsLoaded } = useSettings();
  const [params, setParams] = useSearchParams();
  const [result, setResult] = useState(null); // { jobs, total, pages }
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [choices, setChoices] = useState({ categories: [], types: [] });
  const [view, setView] = useState(readView);
  const [openId, setOpenId] = useState(null);
  const saved = useSavedJobs();
  const applied = useAppliedJobs();

  const filters = readFilters(params);
  const sort = params.get("sort") || "";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const request = JSON.stringify(toRequest(filters, sort, page, perPage));

  useEffect(() => {
    Promise.all([categoriesApi.getAll(), jobTypes.getAll()])
      .then(([categories, types]) => setChoices({ categories: categories.data.data.map(categoryView), types: types.data.data }))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!settingsLoaded) return undefined;
    let active = true;
    setLoading(true);
    jobsApi
      .getAll(JSON.parse(request))
      .then((res) => {
        if (!active) return;
        const { data, total, last_page: pages } = res.data.data;
        if (!data.length && total > 0) {
          // An old link to a page that is gone: show the last page
          setParams(
            (now) => {
              now.set("page", pages);
              return now;
            },
            { replace: true },
          );
          return;
        }
        setResult({ jobs: data, total, pages });
        setFailed(false);
      })
      .catch(() => active && setFailed(true))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [request, settingsLoaded, attempt, setParams]);

  const groups = useMemo(() => filterGroups(choices.categories, choices.types), [choices]);
  const active = activeChoices(filters, groups);
  // Typing does not fill the history of the browser
  const change = (next, replace = false) => setParams(toAddress(next, sort, 1), { replace });
  const clear = () => setParams(toAddress({}, sort, 1));
  const clearMenus = () => change({ search: filters.search, location: filters.location });
  const goTo = (number) => {
    setParams(toAddress(filters, sort, number));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const changeView = (next) => {
    setView(next);
    try {
      localStorage.setItem(VIEW_KEY, next);
    } catch {
      // Private windows may not allow it
    }
  };

  const list = result?.jobs || [];
  const open = list.find((job) => job.id === openId) || list[0];

  return (
    <>
      <JobsHeader filters={filters} onSearch={(search) => search !== filters.search && change({ ...filters, search }, true)} onPlace={(location) => change({ ...filters, location })} />

      <div className="sticky z-30 top-[calc(4rem+var(--bar))] md:top-[calc(5rem+var(--bar))] bg-white border-b border-slate-200">
        <div className="page-width py-3 flex items-center gap-2">
          <FilterMenus groups={groups} filters={filters} onChange={change} />
          <FilterSheet groups={groups} filters={filters} onChange={change} onClear={clearMenus} total={result?.total ?? 0} />
          <div className="flex items-center gap-2 ml-auto min-w-0">
            <FilterSelect
              label="តម្រៀប"
              value={sort}
              onChange={(next) => setParams(toAddress(filters, next, 1))}
              options={SORTS.map(({ value, label }) => [value, label])}
            />
            <div role="group" aria-label="របៀបបង្ហាញ" className="max-lg:hidden flex p-1 rounded-xl bg-slate-100">
              {VIEWS.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  aria-label={label}
                  title={label}
                  aria-pressed={view === value}
                  onClick={() => changeView(value)}
                  className={`size-9 grid place-items-center rounded-lg cursor-pointer transition-colors outline-none focus-visible:ring-3 focus-visible:ring-blue-300 ${
                    view === value ? "bg-white text-blue-700 shadow-sm" : "text-slate-500 hover:text-slate-900"
                  }`}
                >
                  <Icon className="size-5" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="page-width py-5 md:py-7">
        <div className="flex flex-wrap items-center gap-2 mb-4 md:mb-5">
          <p role="status" className="mr-2 text-lg font-bold text-slate-900">
            {result ? `${result.total.toLocaleString("en-US")} ការងារ` : "កំពុងស្វែងរក…"}
          </p>
          {active.map(({ key, label, off }) => (
            <button
              key={key}
              type="button"
              aria-label={`ដក ${label}`}
              onClick={() => change(off)}
              className="h-9 pl-3.5 pr-2.5 inline-flex items-center gap-1.5 rounded-full bg-blue-100 text-sm font-semibold text-blue-800 hover:bg-blue-200 cursor-pointer transition-colors outline-none focus-visible:ring-3 focus-visible:ring-blue-300"
            >
              {label} <X className="size-4" />
            </button>
          ))}
          {active.length > 1 && (
            <button type="button" onClick={clear} className="h-9 px-2 text-sm font-semibold text-slate-600 underline underline-offset-4 hover:text-slate-900 cursor-pointer">
              សម្អាតទាំងអស់
            </button>
          )}
        </div>

        {failed ? (
          <ErrorState message="មិនអាចទាញយកការងារបានទេ" onRetry={() => setAttempt(attempt + 1)} />
        ) : !result ? (
          <div className={view === "grid" ? gridClass : splitClass}>
            <div className={view === "grid" ? "contents" : "space-y-3"}>
              {[1, 2, 3, 4].map((key) => (
                <Skeleton key={key} className={view === "grid" ? "h-60 rounded-3xl" : "h-36 rounded-2xl"} />
              ))}
            </div>
            {view === "split" && <Skeleton className="max-lg:hidden h-[36rem] rounded-3xl" />}
          </div>
        ) : !list.length ? (
          <EmptyState
            mood="search"
            title="រកមិនឃើញការងារទេ"
            description="សាកពាក្យផ្សេង ឬដកតម្រងខ្លះចេញ។"
            actionText={active.length ? "សម្អាតទាំងអស់" : undefined}
            onAction={active.length ? clear : undefined}
          />
        ) : (
          // The old jobs stay, a little lighter, until the new ones are here
          <div aria-busy={loading} className={`transition-opacity ${loading ? "opacity-60" : ""}`}>
            {view === "grid" ? (
              <ul className={`${gridClass} max-lg:hidden`}>
                {list.map((job) => (
                  <li key={job.id} className="min-w-0">
                    <JobCard job={job} saved={saved} applied={applied.has(job.id)} />
                  </li>
                ))}
              </ul>
            ) : null}
            <div className={view === "grid" ? "lg:hidden" : splitClass}>
              <ul className="grid gap-3 md:max-lg:grid-cols-2">
                {list.map((job) => (
                  <JobListItem key={job.id} job={job} active={job.id === open.id} onOpen={setOpenId} saved={saved} applied={applied.has(job.id)} />
                ))}
              </ul>
              {view === "split" && (
                <div className="max-lg:hidden sticky top-[calc(10.25rem+var(--bar))] h-[calc(100dvh-11.5rem-var(--bar))] min-h-96">
                  <JobPreviewPane job={open} saved={saved} applied={applied.has(open.id)} />
                </div>
              )}
            </div>
            <Pagination currentPage={page} totalPages={result.pages} onPageChange={goTo} />
          </div>
        )}
      </div>
    </>
  );
};

export default Jobs;
