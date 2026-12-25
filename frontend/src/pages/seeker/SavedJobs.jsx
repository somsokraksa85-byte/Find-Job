import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Search, Trash2 } from "lucide-react";
import { confirmDialog } from "@/components/common/ConfirmDialog";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import FilterChips from "@/components/common/FilterChips";
import ListSkeleton from "@/components/common/ListSkeleton";
import PageHeader from "@/components/common/PageHeader";
import SearchInput from "@/components/common/SearchInput";
import FilterSelect from "@/components/common/manage/FilterSelect";
import SavedJobCard from "@/components/seeker/SavedJobCard";
import { Button } from "@/components/ui/button";
import { isExpiring, jobStatus, lastDay } from "@/lib/jobs";
import { applications, savedJobs } from "@/services/api";

const isOpen = (job) => jobStatus(job) === "published";
const SHOW = [
  { value: "all", label: "ទាំងអស់", test: () => true },
  { value: "open", label: "មិនទាន់ដាក់ពាក្យ", test: (job) => isOpen(job) && !job.applied },
  { value: "soon", label: "ជិតផុតកំណត់", test: (job) => isExpiring(job) && !job.applied },
  { value: "applied", label: "បានដាក់ពាក្យ", test: (job) => job.applied },
  { value: "closed", label: "បិទហើយ", test: (job) => !isOpen(job) },
];
const pay = (job) => Number(job.salary_max || job.salary_min || 0);
const SORTS = {
  newest: ["រក្សាទុកថ្មីបំផុត", (a, b) => new Date(b.pivot?.created_at) - new Date(a.pivot?.created_at)],
  deadline: ["ជិតផុតកំណត់មុន", (a, b) => isOpen(b) - isOpen(a) || lastDay(a).localeCompare(lastDay(b))],
  pay: ["ប្រាក់ខែខ្ពស់បំផុត", (a, b) => pay(b) - pay(a)],
};

const SeekerSavedJobs = () => {
  const navigate = useNavigate();
  const [list, setList] = useState(null);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");
  const [show, setShow] = useState("all");
  const [sort, setSort] = useState("newest");

  const load = useCallback(async () => {
    try {
      const [saved, sent] = await Promise.all([savedJobs.getAll(), applications.getAll()]);
      const applied = new Set(sent.data.data.map((app) => app.job_id));
      setList(saved.data.data.data.map((job) => ({ ...job, applied: applied.has(job.id) })));
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  if (failed && !list) return <ErrorState message="មិនអាចទាញយកការងារបានទេ" onRetry={load} />;
  if (!list) return <ListSkeleton />;

  const term = search.trim().toLowerCase();
  const matching = list.filter((job) => [job.title, job.company?.name, job.location].some((text) => text?.toLowerCase().includes(term)));
  const visible = matching.filter(SHOW.find(({ value }) => value === show).test).sort(SORTS[sort][1]);
  const closed = list.filter((job) => !isOpen(job));

  const putBack = async (job, id) => {
    toast.dismiss(id);
    try {
      await savedJobs.save({ job_id: job.id });
      setList((prev) => (prev.some((item) => item.id === job.id) ? prev : [...prev, job]));
    } catch {
      toast.error("មិនអាចរក្សាទុកវិញបានទេ");
    }
  };
  // Goes away at once, and can be taken back for a few seconds
  const remove = async (job) => {
    setList((prev) => prev.filter((item) => item.id !== job.id));
    try {
      await savedJobs.unsave(job.id);
      toast(
        (item) => (
          <span className="flex items-center gap-3">
            បានដកចេញ
            {isOpen(job) && (
              <button type="button" className="min-h-9 px-2 font-bold text-blue-700 cursor-pointer" onClick={() => putBack(job, item.id)}>
                យកមកវិញ
              </button>
            )}
          </span>
        ),
        { duration: 6000 },
      );
    } catch {
      setList((prev) => [...prev, job]);
      toast.error("មិនអាចដកចេញបានទេ");
    }
  };
  const removeClosed = async () => {
    if (!(await confirmDialog(`ដកការងារដែលបិទហើយ ${closed.length} ចេញពីបញ្ជី?`, { action: "ដកចេញ" }))) return;
    const results = await Promise.allSettled(closed.map((job) => savedJobs.unsave(job.id)));
    const gone = closed.filter((_, index) => results[index].status === "fulfilled").map((job) => job.id);
    setList((prev) => prev.filter((job) => !gone.includes(job.id)));
    setShow("all");
    if (gone.length === closed.length) toast.success(`បានដកចេញ ${gone.length}`);
    else toast.error("ខ្លះមិនអាចដកចេញបានទេ សូមព្យាយាមម្តងទៀត");
  };

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader title="ការងារដែលបានរក្សាទុក" description={list.length ? "ដាក់ពាក្យមុនពេលផុតកំណត់" : undefined} />
      {list.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl">
          <EmptyState
            title="មិនទាន់មានការងារដែលបានរក្សាទុក"
            description="ចុចរូបចំណាំលើការងារដែលអ្នកចូលចិត្ត ដើម្បីរកវាឃើញនៅទីនេះ។"
            actionText="ស្វែងរកការងារ"
            onAction={() => navigate("/jobs")}
          />
        </div>
      ) : (
        <>
          <SearchInput value={search} onChange={setSearch} placeholder="ស្វែងរកការងារ ក្រុមហ៊ុន ឬទីតាំង" />
          <FilterChips label="បង្ហាញ" value={show} onChange={setShow} options={SHOW.map(({ value, label, test }) => ({ value, label, count: matching.filter(test).length }))} />
          <div className="flex flex-wrap gap-2 my-4">
            <FilterSelect label="តម្រៀប" value={sort} onChange={setSort} options={Object.entries(SORTS).map(([id, [label]]) => [id, label])} />
            {closed.length > 0 && (
              <Button variant="outline" className="h-10 px-4 rounded-xl bg-white" onClick={removeClosed}>
                <Trash2 /> ដកការងារដែលបិទ ({closed.length})
              </Button>
            )}
            <Button variant="ghost" className="h-10 px-4 rounded-xl ml-auto" onClick={() => navigate("/jobs")}>
              <Search /> រកការងារទៀត
            </Button>
          </div>
          {visible.length ? (
            <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
              {visible.map((job) => (
                <SavedJobCard key={job.id} job={job} applied={job.applied} onRemove={remove} />
              ))}
            </div>
          ) : (
            <EmptyState
              mood="search"
              title="រកមិនឃើញការងារ"
              description="គ្មានការងារត្រូវនឹងតម្រងរបស់អ្នកទេ"
              actionText="សម្អាតតម្រង"
              onAction={() => {
                setSearch("");
                setShow("all");
              }}
            />
          )}
        </>
      )}
    </div>
  );
};

export default SeekerSavedJobs;
