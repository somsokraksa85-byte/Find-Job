import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { CalendarClock, CircleCheck, Hourglass, Send } from "lucide-react";
import { confirmDialog } from "@/components/common/ConfirmDialog";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import FilterChips from "@/components/common/FilterChips";
import ListSkeleton from "@/components/common/ListSkeleton";
import PageHeader from "@/components/common/PageHeader";
import SearchInput from "@/components/common/SearchInput";
import StatTile from "@/components/common/StatTile";
import ApplicationCard, { SEEKER_STATUS } from "@/components/seeker/ApplicationCard";
import { useLiveReload } from "@/hooks/useLive";
import { errorText } from "@/hooks/useAdminList";
import { interviewTime, isAhead, nextInterview } from "@/lib/interviews";
import { applications } from "@/services/api";

const waiting = (app) => ["pending", "reviewing"].includes(app.status);

const SeekerApplications = () => {
  const navigate = useNavigate();
  const [list, setList] = useState(null);
  const [failed, setFailed] = useState(false);
  const [search, setSearch] = useState("");
  const [show, setShow] = useState("all");

  const load = useCallback(async () => {
    try {
      setList((await applications.getAll()).data.data);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  // The company changed something: show it without a refresh
  useLiveReload(load);

  if (failed && !list) return <ErrorState message="មិនអាចទាញយកពាក្យសុំបានទេ" onRetry={load} />;
  if (!list) return <ListSkeleton />;

  const withdraw = async (app) => {
    if (!(await confirmDialog(`តើអ្នកចង់ដកពាក្យសុំ "${app.job?.title}" មែនទេ?`, { action: "ដកពាក្យ" }))) return;
    try {
      await applications.delete(app.id);
      setList((prev) => prev.filter((item) => item.id !== app.id));
      toast.success("បានដកពាក្យសុំ");
    } catch (err) {
      toast.error(err.response?.status === 400 ? "ក្រុមហ៊ុនបានបន្តទៅជំហានក្រោយហើយ មិនអាចដកបានទេ" : errorText(err, "មិនអាចដកពាក្យសុំបានទេ"));
      load();
    }
  };

  const term = search.trim().toLowerCase();
  const matching = list.filter((app) => [app.job?.title, app.job?.company?.name].some((text) => text?.toLowerCase().includes(term)));
  const visible = matching.filter((app) => show === "all" || app.status === show);
  const upcoming = list
    .filter((app) => isAhead(nextInterview(app)))
    .sort((a, b) => new Date(nextInterview(a).scheduled_at) - new Date(nextInterview(b).scheduled_at));
  const [soonest] = upcoming;

  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader title="ពាក្យសុំការងាររបស់ខ្ញុំ" description={list.length ? "តាមដានថាពាក្យសុំនីមួយៗដល់ជំហានណា" : undefined} />
      {list.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl">
          <EmptyState
            title="អ្នកមិនទាន់បានដាក់ពាក្យទេ"
            description="រកការងារដែលអ្នកចូលចិត្ត ហើយដាក់ពាក្យក្នុងពេលតែមួយនាទី។"
            actionText="ស្វែងរកការងារ"
            onAction={() => navigate("/jobs")}
          />
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <StatTile icon={Send} label="បានដាក់ពាក្យ" value={list.length} className="bg-blue-50 text-blue-700" />
            <StatTile icon={Hourglass} label="កំពុងរង់ចាំ" value={list.filter(waiting).length} className="bg-amber-50 text-amber-700" />
            <StatTile icon={CalendarClock} label="សម្ភាសន៍ខាងមុខ" value={upcoming.length} className="bg-violet-50 text-violet-700" />
            <StatTile icon={CircleCheck} label="បានទទួលយក" value={list.filter((app) => app.status === "accepted").length} className="bg-emerald-50 text-emerald-700" />
          </div>
          {soonest && (
            <p className="flex items-start gap-3 mt-3 p-4 rounded-2xl bg-[#1b1340] text-white">
              <CalendarClock className="size-6 shrink-0 text-[#ffc629]" />
              <span className="min-w-0">
                <span className="block text-sm text-white/80">សម្ភាសន៍បន្ទាប់ · {soonest.job?.company?.name}</span>
                <span className="block font-bold break-words">{interviewTime(nextInterview(soonest))}</span>
              </span>
            </p>
          )}
          <div className="mt-6">
            {list.length > 3 && <SearchInput value={search} onChange={setSearch} placeholder="ស្វែងរកការងារ ឬក្រុមហ៊ុន" />}
            <FilterChips
              label="ស្ថានភាព"
              value={show}
              onChange={setShow}
              options={[
                { value: "all", label: "ទាំងអស់", count: matching.length },
                ...Object.entries(SEEKER_STATUS)
                  .map(([value, { label }]) => ({ value, label, count: matching.filter((app) => app.status === value).length }))
                  .filter(({ value, count }) => count || value === show),
              ]}
            />
          </div>
          {visible.length ? (
            <div className="grid lg:grid-cols-2 gap-4 mt-4 items-start">
              {visible.map((app) => (
                <ApplicationCard key={app.id} app={app} onWithdraw={withdraw} />
              ))}
            </div>
          ) : (
            <EmptyState
              mood="search"
              title="រកមិនឃើញពាក្យសុំ"
              description="គ្មានពាក្យសុំត្រូវនឹងតម្រងរបស់អ្នកទេ"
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

export default SeekerApplications;
