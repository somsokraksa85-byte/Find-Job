import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { LayoutGrid, List, X } from "lucide-react";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import Pagination from "@/components/common/Pagination";
import FilterSelect from "@/components/common/manage/FilterSelect";
import CompanyCard from "@/components/companies/CompanyCard";
import CompanyRow from "@/components/companies/CompanyRow";
import { FilterMenus, FilterSheet } from "@/components/jobs/list/FilterMenus";
import JobsHeader from "@/components/jobs/list/JobsHeader";
import { Skeleton } from "@/components/ui/skeleton";
import { useFollowedCompanies } from "@/hooks/useFollowedCompanies";
import { COMPANY_SORTS, companyFilterGroups, readCompanyFilters } from "@/lib/companyFilters";
import { activeChoices, toAddress } from "@/lib/jobFilters";
import { companies as companiesApi } from "@/services/api";

const PER_PAGE = 12;
const VIEW_KEY = "orkas-companies-view";
const VIEWS = [
  { value: "grid", label: "ក្រឡា", icon: LayoutGrid },
  { value: "list", label: "បញ្ជី", icon: List },
];
const gridClass = "grid sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 md:gap-5";

const readView = () => {
  try {
    return localStorage.getItem(VIEW_KEY) === "list" ? "list" : "grid";
  } catch {
    return "grid";
  }
};

const Companies = () => {
  const [params, setParams] = useSearchParams();
  const [result, setResult] = useState(null); // { list, total, pages }
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [choices, setChoices] = useState({ industries: [], sizes: [] });
  const [view, setView] = useState(readView);
  const followed = useFollowedCompanies();

  const filters = readCompanyFilters(params);
  const sort = params.get("sort") || "";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const request = toAddress(filters, sort, page).toString();

  useEffect(() => {
    companiesApi
      .getFilters()
      .then((res) => setChoices(res.data.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    companiesApi
      .getAll({ ...Object.fromEntries(new URLSearchParams(request)), per_page: PER_PAGE })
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
        setResult({ list: data, total, pages });
        setFailed(false);
      })
      .catch(() => active && setFailed(true))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [request, attempt, setParams]);

  const groups = useMemo(() => companyFilterGroups(choices, followed.isSeeker), [choices, followed.isSeeker]);
  const active = activeChoices(filters, groups);
  // Typing does not fill the history of the browser
  const change = (next, replace = false) => setParams(toAddress(next, sort, 1), { replace });
  const clear = () => setParams(toAddress({}, sort, 1));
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

  const list = result?.list || [];
  const showRows = view === "list";

  return (
    <>
      <JobsHeader
        title="ស្វែងរកក្រុមហ៊ុនល្អៗ"
        note={choices.companies ? `${choices.companies} ក្រុមហ៊ុន និង ${choices.open_jobs} ការងារបើក` : "ស្គាល់ក្រុមហ៊ុន មុនពេលដាក់ពាក្យ"}
        label="ស្វែងរកក្រុមហ៊ុន"
        placeholder="ឈ្មោះក្រុមហ៊ុន ឬវិស័យ"
        filters={filters}
        onSearch={(search) => search !== filters.search && change({ ...filters, search }, true)}
        onPlace={(location) => change({ ...filters, location })}
      />

      <div className="sticky z-30 top-[calc(4rem+var(--bar))] md:top-[calc(5rem+var(--bar))] bg-white border-b border-slate-200">
        <div className="page-width py-3 flex items-center gap-2">
          <FilterMenus groups={groups} filters={filters} onChange={change} />
          <FilterSheet
            groups={groups}
            filters={filters}
            onChange={change}
            onClear={() => change({ search: filters.search, location: filters.location })}
            total={result?.total ?? 0}
            unit="ក្រុមហ៊ុន"
          />
          <div className="flex items-center gap-2 ml-auto min-w-0">
            <FilterSelect
              label="តម្រៀប"
              value={sort}
              onChange={(next) => setParams(toAddress(filters, next, 1))}
              options={COMPANY_SORTS.map(({ value, label }) => [value, label])}
            />
            <div role="group" aria-label="របៀបបង្ហាញ" className="max-md:hidden flex p-1 rounded-xl bg-slate-100">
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
            {result ? `${result.total.toLocaleString("en-US")} ក្រុមហ៊ុន` : "កំពុងស្វែងរក…"}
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
          <ErrorState message="មិនអាចទាញយកក្រុមហ៊ុនបានទេ" onRetry={() => setAttempt(attempt + 1)} />
        ) : !result ? (
          <div className={gridClass}>
            {[1, 2, 3, 4, 5, 6].map((key) => (
              <Skeleton key={key} className="h-80 rounded-3xl" />
            ))}
          </div>
        ) : !list.length ? (
          <EmptyState
            mood="search"
            title="រកមិនឃើញក្រុមហ៊ុនទេ"
            description="សាកពាក្យផ្សេង ឬដកតម្រងខ្លះចេញ។"
            actionText={active.length ? "សម្អាតទាំងអស់" : undefined}
            onAction={active.length ? clear : undefined}
          />
        ) : (
          // The old companies stay, a little lighter, until the new ones are here
          <div aria-busy={loading} className={`transition-opacity ${loading ? "opacity-60" : ""}`}>
            {showRows && (
              <ul className="max-md:hidden grid gap-3">
                {list.map((company) => (
                  <li key={company.id} className="min-w-0">
                    <CompanyRow company={company} followed={followed} />
                  </li>
                ))}
              </ul>
            )}
            <ul className={`${gridClass} ${showRows ? "md:hidden" : ""}`}>
              {list.map((company) => (
                <li key={company.id} className="min-w-0">
                  <CompanyCard company={company} followed={followed} />
                </li>
              ))}
            </ul>
            <Pagination currentPage={page} totalPages={result.pages} onPageChange={goTo} />
          </div>
        )}
      </div>
    </>
  );
};

export default Companies;
