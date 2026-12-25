import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Briefcase, Eye, PlusCircle, Radio, Users } from "lucide-react";
import { jobs } from "../../services/api";
import { useLiveReload } from "../../hooks/useLive";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import ListSkeleton from "../../components/common/ListSkeleton";
import PageHeader from "../../components/common/PageHeader";
import StatTile from "../../components/common/StatTile";
import JobSheet from "../../components/employer/jobs/JobSheet";
import JobsToDo from "../../components/employer/jobs/JobsToDo";
import JobsManager from "../../components/jobs/manage/JobsManager";
import { jobStatus } from "../../lib/jobs";
import { shrinkImage } from "../../lib/image";
import { Button } from "@/components/ui/button";

const APPLICATIONS = "/employer/applications";
const jobsApi = {
  setStatus: jobs.updateStatus,
  remove: jobs.delete,
  uploadImage: async (id, file) => (await jobs.uploadImage(id, await shrinkImage(file, 1600))).data.data,
};

const EmployerMyJobs = () => {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [list, setList] = useState(null);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    setError(false);
    try {
      const res = await jobs.getEmployerJobs();
      setList(res.data?.data || []);
    } catch (err) {
      console.error("Error fetching jobs:", err);
      setError(true);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);
  useLiveReload(load);

  if (error && !list) return <ErrorState message="មិនអាចទាញយកការងារបានទេ" onRetry={load} />;
  if (!list) return <ListSkeleton />;

  // The open job is in the address, so the back button of a phone closes the panel
  const setOpen = (id) =>
    setParams(
      (prev) => {
        if (id) prev.set("open", id);
        else prev.delete("open");
        return prev;
      },
      { replace: !id },
    );
  const opened = list.find((job) => job.id === Number(params.get("open")));
  const sum = (key) => list.reduce((total, job) => total + (job[key] || 0), 0);

  return (
    <div>
      <PageHeader title="ការងាររបស់ខ្ញុំ" description="គ្រប់គ្រងការងារ និងមើលថាមួយណាទទួលបានលទ្ធផលល្អ">
        <Button asChild size="xl" className="w-full sm:w-auto">
          <Link to="/employer/post-job">
            <PlusCircle /> ប្រកាសការងារ
          </Link>
        </Button>
      </PageHeader>

      {list.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-3xl">
          <EmptyState
            title="មិនទាន់មានការងារ"
            description="ប្រកាសការងារដំបូងរបស់អ្នក។ មានគំរូជាភាសាខ្មែរ ដែលជួយអ្នកសរសេរបានលឿន។"
            actionText="ប្រកាសការងារដំបូង"
            onAction={() => navigate("/employer/post-job")}
          />
        </div>
      ) : (
        <JobsManager
          jobs={list}
          setJobs={setList}
          api={jobsApi}
          onEdit={(job) => navigate(`/employer/jobs/${job.id}/edit`)}
          onOpen={(job) => setOpen(job.id)}
          onDuplicate={(job) => navigate(`/employer/post-job?copy=${job.id}`)}
          applicationsPath={APPLICATIONS}
        >
          {({ actions, only, extend }) => (
            <>
              <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
                <StatTile icon={Briefcase} label="ការងារទាំងអស់" value={list.length} note="ចុចដើម្បីមើល" className="bg-blue-50 text-blue-700" onClick={() => only("all")} />
                <StatTile
                  icon={Radio}
                  label="កំពុងផ្សាយ"
                  value={list.filter((job) => jobStatus(job) === "published").length}
                  note="ចុចដើម្បីមើល"
                  className="bg-emerald-50 text-emerald-700"
                  onClick={() => only("published")}
                />
                <StatTile icon={Eye} label="អ្នកមើលការងារ" value={sum("views")} note="ការងារទាំងអស់រួមគ្នា" className="bg-purple-50 text-purple-700" />
                <StatTile
                  icon={Users}
                  label="បេក្ខជន"
                  value={sum("applications_count")}
                  note={`${sum("recent_count")} ថ្មីក្នុង 7 ថ្ងៃ`}
                  className="bg-amber-50 text-amber-700"
                  onClick={() => navigate(APPLICATIONS)}
                />
              </div>
              <JobsToDo jobs={list} busy={actions.busy} onExtend={extend} />
              <div className="h-6" />
              <JobSheet job={opened} actions={actions} applicationsPath={APPLICATIONS} onClose={() => setOpen(null)} />
            </>
          )}
        </JobsManager>
      )}
    </div>
  );
};

export default EmployerMyJobs;
