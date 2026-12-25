import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { CalendarPlus, Download, Power, PowerOff, Trash2 } from "lucide-react";
import { confirmDialog } from "@/components/common/ConfirmDialog";
import EmptyState from "@/components/common/EmptyState";
import FilterChips from "@/components/common/FilterChips";
import SearchInput from "@/components/common/SearchInput";
import BulkBar from "@/components/common/manage/BulkBar";
import FilterBar from "@/components/common/manage/FilterBar";
import FilterSelect from "@/components/common/manage/FilterSelect";
import PageFooter from "@/components/common/manage/PageFooter";
import { Button } from "@/components/ui/button";
import { checkImage, useManagedRows, useView } from "@/hooks/useManagedRows";
import { useQueryText } from "@/hooks/useQueryText";
import { downloadCsv } from "@/lib/csv";
import { dayFromToday, isExpiring, isOver, jobStatus, lastDay, salaryText } from "@/lib/jobs";
import { JOB_STATUS } from "@/lib/status";
import DeadlineDialog from "./DeadlineDialog";
import JobGrid from "./JobGrid";
import JobTable from "./JobTable";

const SHOW = [
  { value: "all", label: "ទាំងអស់", test: () => true },
  { value: "published", label: "កំពុងផ្សាយ", test: (job) => jobStatus(job) === "published" },
  { value: "expiring", label: "ជិតផុតកំណត់", test: isExpiring },
  { value: "closed", label: "បានបិទ", test: (job) => jobStatus(job) === "closed" },
  { value: "expired", label: "ផុតកំណត់", test: (job) => jobStatus(job) === "expired" },
  { value: "draft", label: "ព្រាង", test: (job) => jobStatus(job) === "draft" },
];

const SORTS = {
  newest: { label: "ថ្មីបំផុត", compare: (a, b) => new Date(b.created_at) - new Date(a.created_at) },
  deadline: { label: "ជិតផុតកំណត់មុន", compare: (a, b) => lastDay(a).localeCompare(lastDay(b)) },
  applications: {
    label: "បេក្ខជនច្រើនបំផុត",
    compare: (a, b) => (b.applications_count || 0) - (a.applications_count || 0),
  },
  title: { label: "ឈ្មោះ A–Z", compare: (a, b) => a.title.localeCompare(b.title) },
};

const VIEWS_SORT = { label: "មើលច្រើនបំផុត", compare: (a, b) => (b.views || 0) - (a.views || 0) };

const saveFile = (jobs) =>
  downloadCsv(`orkas-jobs-${dayFromToday()}`, [
    ["ការងារ", "ប្រភេទ", "ទម្រង់", "ទីតាំង", "ប្រាក់ខែ", "ស្ថានភាព", "ថ្ងៃផុតកំណត់", "អ្នកមើល", "អ្នករក្សាទុក", "បេក្ខជន"],
    ...jobs.map((job) => [
      job.title,
      job.category?.name,
      job.job_type?.name,
      job.location,
      salaryText(job),
      JOB_STATUS[jobStatus(job)]?.label,
      lastDay(job),
      job.views || 0,
      job.saved_count || 0,
      job.applications_count || 0,
    ]),
  ]);

const NO_FILTERS = { category: "", type: "", company: "", source: "" };

const byAdmin = (job) => Boolean(job.company?.is_admin_created || job.company?.user?.role === "admin");

/** [[id, name]] of everything used by these jobs, sorted by name */
const choices = (jobs, key) =>
  [...new Map(jobs.filter((job) => job[key]).map((job) => [String(job[key].id), job[key].name]))].sort((a, b) =>
    a[1].localeCompare(b[1]),
  );

/**
 * Jobs as a table or as cards, with search, filters, and a switch to open or close each job.
 * Used by admins (all jobs) and employers (their own).
 * api: { setStatus(id, data), remove(id), setFeatured?(id, value), uploadImage?(id, file) }
 * Only for employers: onOpen(job) shows one job, onDuplicate(job) starts a copy of it, and
 * children({ actions, only, extend }) is shown above the list.
 */
const JobsManager = ({ jobs, setJobs, api, onEdit, applicationsPath, isAdmin = false, onOpen, onDuplicate, children }) => {
  const [params] = useSearchParams();
  const [search, setSearch] = useQueryText();
  const [show, setShow] = useState(() => (SHOW.some((item) => item.value === params.get("show")) ? params.get("show") : "all"));
  const [filters, setFilters] = useState(NO_FILTERS);
  const [sort, setSort] = useState("newest");
  const [view, setView] = useView("jobs-view");
  const [dating, setDating] = useState(null);

  const term = search.trim().toLowerCase();
  const matching = jobs.filter(
    (job) =>
      [job.title, job.company?.name, job.location].some((text) => text?.toLowerCase().includes(term)) &&
      (!filters.category || String(job.category?.id) === filters.category) &&
      (!filters.type || String(job.job_type?.id) === filters.type) &&
      (!filters.company || String(job.company?.id) === filters.company) &&
      (!filters.source || byAdmin(job) === (filters.source === "admin")),
  );
  const sorts = isAdmin ? SORTS : { ...SORTS, views: VIEWS_SORT };
  const visible = matching.filter(SHOW.find((item) => item.value === show).test).sort(sorts[sort].compare);
  const { rows, chosen, selected, toggle, togglePage, clearSelected, busy, run, setPage, paging } = useManagedRows(visible, setJobs);
  const filtered = Boolean(term) || Object.values(filters).some(Boolean) || show !== "all";

  const change = (setter) => (value) => {
    setter(value);
    setPage(1);
  };
  const setFilter = (key) => change((value) => setFilters((prev) => ({ ...prev, [key]: value })));
  const clear = () => {
    setSearch("");
    setFilters(NO_FILTERS);
    setShow("all");
    setPage(1);
  };

  const only = (value) => {
    clear();
    setShow(value);
  };

  const setStatus = (targets, status, success) =>
    run(
      targets,
      async (job) => {
        await api.setStatus(job.id, { status });
        return { status };
      },
      success,
    );

  const close = (targets) => setStatus(targets, "closed", "បានបិទការងារ");

  const open = async (targets) => {
    // Jobs that are over need a new last day first
    const over = targets.filter(isOver);
    const ready = targets.filter((job) => !isOver(job));
    if (ready.length) await setStatus(ready, "published", "បានបើកការងារ");
    if (over.length) setDating({ jobs: over, open: true });
  };

  const saveDeadline = async (request, deadline) => {
    const ok = await run(
      request.jobs,
      async (job) => {
        const status = request.open || jobStatus(job) === "expired" ? "published" : job.status;
        await api.setStatus(job.id, { status, deadline });
        return { status, deadline };
      },
      request.open ? "បានបើកការងារ" : "បានប្តូរថ្ងៃផុតកំណត់",
    );
    if (ok) setDating(null);
  };

  /** 30 more days, counted from today when the job is over. An expired job opens again. */
  const extend = (job) =>
    saveDeadline(
      { jobs: [job], open: isOver(job) },
      isOver(job) ? dayFromToday(30) : new Date(Date.parse(lastDay(job)) + 30 * 864e5).toISOString().slice(0, 10),
    );

  const remove = async (all) => {
    let targets = all;
    if (!isAdmin) {
      // The server keeps jobs that people applied for, so closing is offered instead
      const kept = all.filter((job) => job.applications_count);
      targets = all.filter((job) => !job.applications_count);
      if (kept.length && !targets.length) {
        const online = kept.filter((job) => jobStatus(job) === "published");
        const reason = kept.length === 1 ? `"${kept[0].title}" មានបេក្ខជន ${kept[0].applications_count} នាក់` : `ការងារទាំង ${kept.length} មានបេក្ខជន`;
        if (!online.length) return void toast.error(`${reason} ដូច្នេះមិនអាចលុបបានទេ`);
        if (await confirmDialog(`${reason} ដូច្នេះមិនអាចលុបបានទេ។ តើអ្នកចង់បិទវាជំនួសវិញទេ?`, { action: "បិទការងារ" })) await close(online);
        return;
      }
      if (kept.length) toast(`ការងារ ${kept.length} មានបេក្ខជន នឹងមិនត្រូវលុបទេ`);
    }
    const question =
      targets.length === 1
        ? `តើអ្នកចង់លុបការងារ "${targets[0].title}" មែនទេ?${isAdmin ? " ពាក្យសុំរបស់ការងារនេះក៏នឹងត្រូវលុបដែរ។" : ""}`
        : `តើអ្នកចង់លុបការងារ ${targets.length} មែនទេ?${isAdmin ? " ពាក្យសុំរបស់ការងារទាំងនេះក៏នឹងត្រូវលុបដែរ។" : ""}`;
    if (!(await confirmDialog(question, { action: "លុប" }))) return;
    await run(
      targets,
      async (job) => {
        await api.remove(job.id);
        return null;
      },
      "បានលុបការងារ",
    );
  };

  const actions = {
    busy,
    edit: onEdit,
    view: onOpen,
    duplicate: onDuplicate,
    remove,
    setOpen: (job, next) => (next ? open([job]) : close([job])),
    changeDeadline: (job) => setDating({ jobs: [job], open: false }),
    setFeatured:
      api.setFeatured &&
      ((job, value) =>
        run(
          [job],
          async () => {
            await api.setFeatured(job.id, value);
            return { is_featured: value };
          },
          value ? "បានដាក់ជាការងារពិសេស" : "បានដកចេញពីការងារពិសេស",
        )),
    uploadImage:
      api.uploadImage &&
      ((job, file) => {
        if (file && checkImage(file)) run([job], () => api.uploadImage(job.id, file), "បានប្តូររូបភាព");
      }),
  };

  const list = { jobs: rows, actions, selected, onSelect: toggle, applicationsPath };

  return (
    <div>
      {children?.({ actions, only, extend })}
      <SearchInput
        value={search}
        onChange={change(setSearch)}
        placeholder={isAdmin ? "ស្វែងរកការងារ ក្រុមហ៊ុន ឬទីតាំង" : "ស្វែងរកការងារ ឬទីតាំង"}
      />
      <FilterChips
        label="ស្ថានភាព"
        value={show}
        onChange={change(setShow)}
        options={SHOW.map(({ value, label, test }) => ({ value, label, count: matching.filter(test).length }))}
      />

      <FilterBar view={view} onView={setView} onClear={filtered ? clear : undefined}>
          <FilterSelect label="ប្រភេទ" all="គ្រប់ប្រភេទ" value={filters.category} onChange={setFilter("category")} options={choices(jobs, "category")} />
          <FilterSelect label="ទម្រង់ការងារ" all="គ្រប់ទម្រង់" value={filters.type} onChange={setFilter("type")} options={choices(jobs, "job_type")} />
          {isAdmin && (
            <>
              <FilterSelect label="ក្រុមហ៊ុន" all="គ្រប់ក្រុមហ៊ុន" value={filters.company} onChange={setFilter("company")} options={choices(jobs, "company")} />
              <FilterSelect
                label="ប្រភព"
                all="គ្រប់ប្រភព"
                value={filters.source}
                onChange={setFilter("source")}
                options={[
                  ["admin", "បង្កើតដោយ Admin"],
                  ["employer", "បង្កើតដោយនិយោជក"],
                ]}
              />
            </>
          )}
          <FilterSelect label="តម្រៀប" value={sort} onChange={change(setSort)} options={Object.entries(sorts).map(([id, item]) => [id, item.label])} />
          {!isAdmin && (
            <Button variant="outline" className="h-10 px-4 rounded-xl bg-white" disabled={!visible.length} onClick={() => saveFile(chosen.length ? chosen : visible)}>
              <Download /> Excel (CSV)
            </Button>
          )}
      </FilterBar>

      <BulkBar
        count={chosen.length}
        onClear={clearSelected}
        actions={[
          { label: "បើក", icon: Power, onClick: () => open(chosen) },
          { label: "បិទ", icon: PowerOff, onClick: () => close(chosen) },
          { label: "ប្តូរថ្ងៃ", icon: CalendarPlus, onClick: () => setDating({ jobs: chosen, open: false }) },
          { label: "លុប", icon: Trash2, onClick: () => remove(chosen), danger: true },
        ]}
      />

      {rows.length === 0 ? (
        <EmptyState
          mood={jobs.length ? "search" : "sleepy"}
          title="មិនមានការងារ"
          description={jobs.length ? "គ្មានការងារត្រូវនឹងតម្រងរបស់អ្នកទេ" : "ការងារដែលបានបង្កើតនឹងបង្ហាញនៅទីនេះ"}
          actionText={filtered ? "សម្អាតតម្រង" : undefined}
          onAction={clear}
        />
      ) : (
        <>
          {/* A table does not fit on phones and tablets, so they always get the cards */}
          {view === "table" && (
            <div className="hidden xl:block">
              <JobTable {...list} onSelectAll={togglePage} />
            </div>
          )}
          <div className={view === "table" ? "xl:hidden" : ""}>
            <JobGrid {...list} />
          </div>
          <PageFooter {...paging} />
        </>
      )}

      <DeadlineDialog request={dating} onClose={() => setDating(null)} onSave={saveDeadline} />
    </div>
  );
};

export default JobsManager;
