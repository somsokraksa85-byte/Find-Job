import React, { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CircleCheck, Download, Inbox, ListChecks, Search, Star, Users, X } from "lucide-react";
import toast from "react-hot-toast";
import { confirmDialog } from "@/components/common/ConfirmDialog";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import FilterChips from "@/components/common/FilterChips";
import ListSkeleton from "@/components/common/ListSkeleton";
import PageHeader from "@/components/common/PageHeader";
import SearchInput from "@/components/common/SearchInput";
import StatTile from "@/components/common/StatTile";
import BulkBar from "@/components/common/manage/BulkBar";
import FilterBar from "@/components/common/manage/FilterBar";
import FilterSelect from "@/components/common/manage/FilterSelect";
import PageFooter from "@/components/common/manage/PageFooter";
import ApplicantGrid from "@/components/employer/applications/ApplicantGrid";
import ApplicantSheet from "@/components/employer/applications/ApplicantSheet";
import ApplicantTable from "@/components/employer/applications/ApplicantTable";
import UpcomingInterviews from "@/components/employer/applications/UpcomingInterviews";
import { Button } from "@/components/ui/button";
import { errorText } from "@/hooks/useAdminList";
import { useLiveReload } from "@/hooks/useLive";
import { useManagedRows, useView } from "@/hooks/useManagedRows";
import { useQueryText } from "@/hooks/useQueryText";
import { downloadCsv } from "@/lib/csv";
import { dayKey } from "@/lib/date";
import { interviewTime, isAhead, nextInterview } from "@/lib/interviews";
import { APPLICATION_STATUS } from "@/lib/status";
import { applications, interviews } from "@/services/api";

const DAY = 24 * 60 * 60 * 1000;
const PERIODS = [
  [1, "24 ម៉ោងចុងក្រោយ"],
  [7, "7 ថ្ងៃចុងក្រោយ"],
  [30, "30 ថ្ងៃចុងក្រោយ"],
  [90, "90 ថ្ងៃចុងក្រោយ"],
];
const FILES = {
  cv: { label: "មាន CV", test: (app) => app.resume },
  letter: { label: "មានលិខិតអម", test: (app) => app.cover_letter },
  note: { label: "មានកំណត់ចំណាំ", test: (app) => app.employer_note },
};
const newest = (a, b) => new Date(b.applied_at) - new Date(a.applied_at);
const interviewAt = (app) => (isAhead(nextInterview(app)) ? new Date(nextInterview(app).scheduled_at).getTime() : Infinity);
const SORTS = {
  newest: { label: "ថ្មីបំផុត", compare: newest },
  oldest: { label: "ចាស់បំផុត", compare: (a, b) => -newest(a, b) },
  name: { label: "ឈ្មោះ A–Z", compare: (a, b) => (a.user?.name || "").localeCompare(b.user?.name || "") },
  interview: {
    label: "សម្ភាសន៍ឆាប់បំផុត",
    // Infinity - Infinity is not a number, so people without an interview are compared by date
    compare: (a, b) => (interviewAt(a) === interviewAt(b) ? newest(a, b) : interviewAt(a) < interviewAt(b) ? -1 : 1),
  },
};
const NO_FILTERS = { job: "", period: "", file: "" };

const saveFile = (list) =>
  downloadCsv(`orkas-applicants-${dayKey(Date.now())}`, [
    ["ថ្ងៃដាក់ពាក្យ", "ឈ្មោះ", "អ៊ីមែល", "លេខទូរសព្ទ", "ការងារ", "ស្ថានភាព", "សម្ភាសន៍", "កំណត់ចំណាំ"],
    ...list.map((app) => [
      dayKey(app.applied_at),
      app.user?.name,
      app.user?.email,
      app.user?.phone,
      app.job?.title,
      APPLICATION_STATUS[app.status]?.label,
      nextInterview(app) ? interviewTime(nextInterview(app)) : "",
      app.employer_note,
    ]),
  ]);

/** Search, filters, the list, and the panel with one applicant */
const Manager = ({ list, setList }) => {
  const [params, setParams] = useSearchParams();
  const [search, setSearch] = useQueryText();
  const [show, setShow] = useState(() => (APPLICATION_STATUS[params.get("show")] ? params.get("show") : "all"));
  const [filters, setFilters] = useState(NO_FILTERS);
  const [starred, setStarred] = useState(false);
  const [sort, setSort] = useState("newest");
  const [view, setView] = useView("applicants-view");

  const term = search.trim().toLowerCase();
  const matching = list.filter(
    (app) =>
      [app.user?.name, app.user?.email, app.user?.phone, app.job?.title].some((text) => text?.toLowerCase().includes(term)) &&
      (!filters.job || app.job_id === Number(filters.job)) &&
      (!filters.period || Date.now() - new Date(app.applied_at) < filters.period * DAY) &&
      (!filters.file || FILES[filters.file].test(app)) &&
      (!starred || app.starred),
  );
  const visible = matching.filter((app) => show === "all" || app.status === show).sort(SORTS[sort].compare);
  const { rows, chosen, selected, toggle, togglePage, clearSelected, busy, run, setPage, paging } = useManagedRows(visible, setList);
  const filtered = Boolean(term) || Object.values(filters).some(Boolean) || starred || show !== "all";
  const jobs = [...new Map(list.map((app) => [app.job_id, app.job?.title])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const count = (status) => list.filter((app) => app.status === status).length;

  const change = (setter) => (value) => {
    setter(value);
    setPage(1);
  };
  const setFilter = (key) => change((value) => setFilters((prev) => ({ ...prev, [key]: value })));
  const clear = () => {
    setSearch("");
    setFilters(NO_FILTERS);
    setStarred(false);
    setShow("all");
    setPage(1);
  };
  const only = (status) => {
    clear();
    setShow(status);
  };

  // The open applicant is in the address, so the back button of a phone closes the panel
  const opened = list.find((app) => app.id === Number(params.get("open")));
  const open = (app) =>
    setParams(
      (prev) => {
        prev.set("open", app.id);
        return prev;
      },
      { replace: Boolean(opened) },
    );
  const close = () =>
    setParams(
      (prev) => {
        prev.delete("open");
        return prev;
      },
      { replace: true },
    );

  const patch = (id, values) => setList((prev) => prev.map((app) => (app.id === id ? { ...app, ...values } : app)));

  const setStatus = async (targets, status) => {
    const { label } = APPLICATION_STATUS[status];
    const changing = targets.filter((app) => app.status !== status);
    if (!changing.length) return;
    if (
      changing.length > 1 &&
      !(await confirmDialog(`បេក្ខជន ${changing.length} នាក់នឹងប្តូរទៅ «${label}» ហើយទទួលដំណឹងភ្លាមៗ។`, { action: "ប្តូរ" }))
    )
      return;
    const done = await run(
      changing,
      async (app) => {
        await applications.updateStatus(app.id, status);
        return { status };
      },
      `បានប្តូរទៅ «${label}» ហើយបានជូនដំណឹង`,
    );
    if (done && targets.length > 1) clearSelected();
  };

  // The star changes at once, and goes back when the server says no
  const star = async (app) => {
    patch(app.id, { starred: !app.starred });
    try {
      await applications.saveNote(app.id, { starred: !app.starred });
    } catch (err) {
      patch(app.id, { starred: app.starred });
      toast.error(errorText(err, "មិនអាចរក្សាទុកបានទេ"));
    }
  };
  const saveNote = (app, text) =>
    run([app], async () => (await applications.saveNote(app.id, { employer_note: text })).data.data, "បានរក្សាទុកកំណត់ចំណាំ");

  const saveInterview = (app, interview, values) =>
    run(
      [app],
      async () => {
        const request = interview
          ? interviews.update(interview.id, values)
          : interviews.create({ ...values, application_id: app.id });
        const { application: _, ...saved } = (await request).data.data;
        return { interviews: [saved], ...(!interview && { status: "interview" }) };
      },
      "បានរក្សាទុក ហើយបានជូនដំណឹងបេក្ខជន",
    );
  const cancelInterview = async (app, interview) => {
    if (!(await confirmDialog("តើអ្នកចង់លុបការណាត់សម្ភាសន៍នេះមែនទេ? បេក្ខជននឹងទទួលដំណឹង។", { action: "លុបការណាត់" }))) return;
    run(
      [app],
      async () => {
        await interviews.delete(interview.id);
        return { interviews: [] };
      },
      "បានលុបការណាត់",
    );
  };

  const actions = { busy, open, setStatus, star, saveNote, saveInterview, cancelInterview };
  const shared = { list: rows, actions, selected, onSelect: toggle };

  return (
    <div>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <StatTile icon={Users} label="បេក្ខជនទាំងអស់" value={list.length} note={`${list.filter((app) => Date.now() - new Date(app.applied_at) < 7 * DAY).length} ថ្មីក្នុង 7 ថ្ងៃ`} className="bg-blue-50 text-blue-700" onClick={clear} />
        <StatTile icon={Inbox} label="រង់ចាំពិនិត្យ" value={count("pending")} note="ចុចដើម្បីមើល" className="bg-amber-50 text-amber-700" onClick={() => only("pending")} />
        <StatTile icon={ListChecks} label="ជាប់ជម្រើស" value={count("shortlisted")} note="ចុចដើម្បីមើល" className="bg-purple-50 text-purple-700" onClick={() => only("shortlisted")} />
        <StatTile icon={CircleCheck} label="បានទទួលយក" value={count("accepted")} note="ចុចដើម្បីមើល" className="bg-emerald-50 text-emerald-700" onClick={() => only("accepted")} />
      </div>
      <UpcomingInterviews list={list} onOpen={open} />

      <div className="mt-6">
        <SearchInput value={search} onChange={change(setSearch)} placeholder="ស្វែងរកឈ្មោះ អ៊ីមែល លេខទូរសព្ទ ឬការងារ" />
        <FilterChips
          label="ស្ថានភាព"
          value={show}
          onChange={change(setShow)}
          options={[
            { value: "all", label: "ទាំងអស់", count: matching.length },
            ...Object.entries(APPLICATION_STATUS).map(([value, { label }]) => ({
              value,
              label,
              count: matching.filter((app) => app.status === value).length,
            })),
          ]}
        />
        <FilterBar view={view} onView={setView} onClear={filtered ? clear : undefined}>
          <FilterSelect label="ការងារ" all="គ្រប់ការងារ" value={filters.job} onChange={setFilter("job")} options={jobs} />
          <FilterSelect label="រយៈពេល" all="គ្រប់ពេល" value={filters.period} onChange={setFilter("period")} options={PERIODS} />
          <FilterSelect label="ឯកសារ" all="គ្រប់ឯកសារ" value={filters.file} onChange={setFilter("file")} options={Object.entries(FILES).map(([id, item]) => [id, item.label])} />
          <FilterSelect label="តម្រៀប" value={sort} onChange={change(setSort)} options={Object.entries(SORTS).map(([id, item]) => [id, item.label])} />
          <Button
            variant="outline"
            aria-pressed={starred}
            className={`h-10 px-4 rounded-xl ${starred ? "border-amber-400 bg-amber-50 hover:bg-amber-100" : "bg-white"}`}
            onClick={() => change(setStarred)(!starred)}
          >
            <Star className={starred ? "fill-amber-400 text-amber-400" : ""} /> មានផ្កាយ
          </Button>
          <Button variant="outline" className="h-10 px-4 rounded-xl bg-white" disabled={!visible.length} onClick={() => saveFile(chosen.length ? chosen : visible)}>
            <Download /> Excel (CSV)
          </Button>
        </FilterBar>

        <BulkBar
          count={chosen.length}
          onClear={clearSelected}
          actions={[
            { label: "កំពុងពិនិត្យ", icon: Search, onClick: () => setStatus(chosen, "reviewing") },
            { label: "ជាប់ជម្រើស", icon: ListChecks, onClick: () => setStatus(chosen, "shortlisted") },
            { label: "បដិសេធ", icon: X, onClick: () => setStatus(chosen, "rejected"), danger: true },
          ]}
        />

        {rows.length === 0 ? (
          <EmptyState mood="search" title="រកមិនឃើញបេក្ខជន" description="គ្មានបេក្ខជនត្រូវនឹងតម្រងរបស់អ្នកទេ" actionText="សម្អាតតម្រង" onAction={clear} />
        ) : (
          <>
            {/* A table does not fit on phones and tablets, so they always get the cards */}
            {view === "table" && (
              <div className="hidden xl:block">
                <ApplicantTable {...shared} onSelectAll={togglePage} />
              </div>
            )}
            <div className={view === "table" ? "xl:hidden" : ""}>
              <ApplicantGrid {...shared} />
            </div>
            <PageFooter {...paging} />
          </>
        )}
      </div>

      <ApplicantSheet app={opened} list={visible} actions={actions} onClose={close} />
    </div>
  );
};

const EmployerApplications = () => {
  const [list, setList] = useState(null);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    try {
      setList((await applications.getEmployerApplications()).data.data);
      setError(false);
    } catch (err) {
      console.error("Error fetching applications:", err);
      setError(true);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  useLiveReload(load);

  if (error && !list) return <ErrorState message="មិនអាចទាញយកពាក្យសុំបានទេ" onRetry={load} />;
  if (!list) return <ListSkeleton />;

  return (
    <div>
      <PageHeader title="បេក្ខជន" description="អ្នកដែលបានដាក់ពាក្យសុំការងាររបស់អ្នក" />
      {list.length ? (
        <Manager list={list} setList={setList} />
      ) : (
        <div className="bg-white border border-slate-200 rounded-3xl pb-10">
          <EmptyState title="មិនទាន់មានបេក្ខជន" description="ពេលមានអ្នកដាក់ពាក្យ អ្នកនឹងឃើញគេនៅទីនេះភ្លាមៗ។ ការងារច្រើន ជួយឱ្យគេរកឃើញអ្នកកាន់តែងាយ។" />
          <div className="flex flex-wrap justify-center gap-2 -mt-6">
            <Button asChild className="h-11 px-5 rounded-xl">
              <Link to="/employer/post-job">ប្រកាសការងារ</Link>
            </Button>
            <Button asChild variant="outline" className="h-11 px-5 rounded-xl">
              <Link to="/employer/jobs">មើលការងាររបស់ខ្ញុំ</Link>
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployerApplications;
