import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Share2 } from "lucide-react";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import ReportDialog from "@/components/employer/reviews/ReportDialog";
import SwipeRow from "@/components/home/SwipeRow";
import ApplySuccessDialog from "@/components/jobs/ApplySuccessDialog";
import JobCard from "@/components/jobs/JobCard";
import MessageEmployerButton from "@/components/jobs/MessageEmployerButton";
import SaveButton from "@/components/jobs/SaveButton";
import ApplyCard, { ApplyButton, messageButton } from "@/components/jobs/details/ApplyCard";
import ApplyDialog from "@/components/jobs/details/ApplyDialog";
import JobCompany from "@/components/jobs/details/JobCompany";
import JobSkills from "@/components/jobs/details/JobSkills";
import JobText from "@/components/jobs/details/JobText";
import JobTop from "@/components/jobs/details/JobTop";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/AuthContext";
import { useFollowedCompanies } from "@/hooks/useFollowedCompanies";
import { useSavedJobs } from "@/hooks/useSavedJobs";
import { isOver } from "@/lib/jobs";
import { copyJobLink } from "@/lib/share";
import { applications, auth, jobs as jobsApi, reports } from "@/services/api";

const REPORT_REASONS = ["ការងារក្លែងក្លាយ ឬឆបោក", "សុំលុយពីបេក្ខជន", "ព័ត៌មានមិនពិត", "ការងារនេះបិទហើយ", "ខ្លឹមសាររើសអើង", "ផ្សេងៗ"];

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { user, loading: userLoading } = useAuth();
  const isSeeker = user?.role === "seeker";
  const [job, setJob] = useState(null);
  const [error, setError] = useState(null); // "missing" or "failed"
  const [others, setOthers] = useState({ similar: [], company: [] });
  const [appliedIds, setAppliedIds] = useState(null); // null: not known yet
  const [mySkills, setMySkills] = useState(null);
  const [applying, setApplying] = useState(false);
  const [sent, setSent] = useState(false);
  const [reporting, setReporting] = useState(false);
  const saved = useSavedJobs();
  const followed = useFollowedCompanies();

  const load = useCallback(() => {
    setError(null);
    return jobsApi
      .getById(id)
      .then((res) => setJob(res.data.data))
      .catch((err) => setError(err.response?.status === 404 ? "missing" : "failed"));
  }, [id]);

  useEffect(() => {
    setJob(null);
    setApplying(false);
    setSent(false);
    setReporting(false);
    load();
  }, [load]);

  const companyId = job?.company_id;
  useEffect(() => {
    setOthers({ similar: [], company: [] });
    if (!companyId) return undefined;
    let active = true;
    const list = (request) => request.then((res) => res.data.data.data || res.data.data).catch(() => []);
    Promise.all([list(jobsApi.getSimilar(id)), list(jobsApi.getByCompany(companyId))]).then(([similar, company]) => {
      if (active) setOthers({ similar, company: company.filter((item) => String(item.id) !== id) });
    });
    return () => {
      active = false;
    };
  }, [id, companyId]);

  useEffect(() => {
    setAppliedIds(null);
    setMySkills(null);
    if (!isSeeker) return undefined;
    let active = true;
    applications
      .getAll()
      .then((res) => active && setAppliedIds(new Set(res.data.data.map((item) => item.job_id))))
      // The server still refuses a second application
      .catch(() => active && setAppliedIds(new Set()));
    auth
      .getProfile()
      .then((res) => active && setMySkills(new Set((res.data.skills || []).map((skill) => skill.id))))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isSeeker, user?.id]);

  const applied = Boolean(job && appliedIds?.has(job.id));
  const wantsToApply = params.has("apply");

  // "Apply" in the job list, and coming back from the login, open this page with ?apply=1
  useEffect(() => {
    if (!wantsToApply || !job || userLoading || (isSeeker && !appliedIds)) return;
    if (!user) {
      navigate("/login", { state: { from: `/jobs/${id}?apply=1` }, replace: true });
      return;
    }
    setParams({}, { replace: true });
    if (isSeeker && !applied && !isOver(job)) setApplying(true);
  }, [wantsToApply, job, userLoading, user, isSeeker, appliedIds, applied, id, navigate, setParams]);

  if (error === "missing") {
    return (
      <EmptyState
        mood="search"
        title="ការងារនេះមិនមានទៀតទេ"
        description="ការងារនេះអាចត្រូវបានបិទ ឬលាក់។ សូមមើលការងារផ្សេងទៀត។"
        actionText="មើលការងារផ្សេងទៀត"
        onAction={() => navigate("/jobs")}
      />
    );
  }
  if (error) return <ErrorState message="មិនអាចទាញយកការងារបានទេ" onRetry={load} />;

  const columns = "grid lg:grid-cols-[minmax(0,1fr)_21rem] xl:grid-cols-[minmax(0,1fr)_24rem] gap-4 md:gap-6 items-start";
  if (!job || String(job.id) !== id) {
    return (
      <div className={`page-width py-4 md:py-8 ${columns}`} role="status" aria-label="កំពុងផ្ទុក">
        <div className="space-y-4 md:space-y-6">
          <Skeleton className="h-[28rem] rounded-3xl" />
          <Skeleton className="h-72 rounded-3xl" />
        </div>
        <Skeleton className="max-lg:hidden h-72 rounded-3xl" />
      </div>
    );
  }

  const canApply = !user || isSeeker;
  const isOwner = user?.role === "employer" && job.company?.user_id === user.id;

  const apply = () => {
    if (user) setApplying(true);
    else {
      toast("សូមចូលប្រើ ដើម្បីដាក់ពាក្យ");
      navigate("/login", { state: { from: `/jobs/${id}?apply=1` } });
    }
  };
  const report = () => {
    if (user) setReporting(true);
    else {
      toast("សូមចូលប្រើ ដើម្បីរាយការណ៍");
      navigate("/login", { state: { from: `/jobs/${id}` } });
    }
  };
  const sendReport = async ({ reason, details }) => {
    try {
      await reports.create({ job_id: job.id, reason, description: details || null });
      toast.success("អរគុណ! យើងនឹងពិនិត្យ");
      setReporting(false);
    } catch (err) {
      if (err.response?.status === 400) {
        toast("អ្នកបានរាយការណ៍ការងារនេះរួចហើយ");
        setReporting(false);
      } else toast.error("មិនអាចផ្ញើបានទេ សូមព្យាយាមម្តងទៀត");
    }
  };
  const share = async () => {
    // Phones open their own share menu
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: job.title, text: `${job.title} · ${job.company?.name}`, url: `${window.location.origin}/jobs/${job.id}` });
      } catch {
        // Closed without sharing
      }
    } else copyJobLink(job.id);
  };

  const markSent = () => {
    setAppliedIds((now) => new Set(now).add(job.id));
    setApplying(false);
    setSent(true);
  };

  const applyProps = { job, canApply, applied, onApply: apply };
  const canReport = !user || isSeeker;

  return (
    <div className="page-width py-4 md:py-8">
      <div className={columns}>
        <div className="min-w-0 space-y-4 md:space-y-6">
          <JobTop
            job={job}
            applied={applied}
            actions={
              <>
                <SaveButton job={job} saved={saved} className="hover:bg-slate-100" />
                <button
                  type="button"
                  onClick={share}
                  aria-label="ចែករំលែក"
                  title="ចែករំលែក"
                  className="size-11 grid place-items-center rounded-full text-slate-600 hover:bg-slate-100 hover:text-blue-700 cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-blue-400"
                >
                  <Share2 className="size-5" />
                </button>
              </>
            }
          />
          <div className="lg:hidden">
            <ApplyCard {...applyProps} isOwner={isOwner} onReport={canReport ? report : undefined} />
          </div>
          {job.image_url && (
            <img src={job.image_url} alt={`រូបភាពរបស់ការងារ ${job.title}`} className="w-full max-h-[40rem] object-contain rounded-3xl border border-slate-200 bg-white" />
          )}
          <div className="p-5 md:p-8 bg-white border border-slate-200 rounded-3xl divide-y divide-slate-200">
            <JobText title="អំពីការងារ" text={job.description} />
            <JobText title="ការទទួលខុសត្រូវ" text={job.responsibilities} />
            <JobText title="លក្ខខណ្ឌ" text={job.requirements} />
          </div>
          <JobSkills skills={job.skills} mine={mySkills} />
          {job.company && <JobCompany company={job.company} jobs={others.company} followed={followed} />}
        </div>
        <aside className="max-lg:hidden sticky top-[calc(6.5rem+var(--bar))]">
          <ApplyCard {...applyProps} isOwner={isOwner} onReport={canReport ? report : undefined} />
        </aside>
      </div>

      {others.similar.length > 0 && (
        <section aria-labelledby="similar-title" className="mt-10 md:mt-14">
          <h2 id="similar-title" className="mb-4 text-xl md:text-2xl font-bold text-slate-900">
            ការងារស្រដៀងគ្នា
          </h2>
          <SwipeRow className="md:gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {others.similar.map((item) => (
              <li key={item.id} className="min-w-0">
                <JobCard job={item} saved={saved} applied={Boolean(appliedIds?.has(item.id))} />
              </li>
            ))}
          </SwipeRow>
        </section>
      )}

      {/* Phones: apply is always under the thumb */}
      {canApply && (
        <div className="md:hidden fixed bottom-0 inset-x-0 z-40 flex gap-2.5 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-white border-t border-slate-200">
          <MessageEmployerButton job={job} label={<span className="sr-only">ផ្ញើសារទៅនិយោជក</span>} className={`${messageButton} w-14 shrink-0 px-0! gap-0! [&_svg]:size-5`} />
          <ApplyButton {...applyProps} className="flex-1 w-auto!" />
        </div>
      )}

      {user && <ApplyDialog open={applying} onOpenChange={setApplying} job={job} user={user} onSent={markSent} />}
      <ApplySuccessDialog open={sent} onOpenChange={setSent} job={job} />
      <ReportDialog
        review={reporting ? job : null}
        onClose={() => setReporting(false)}
        onSend={sendReport}
        title="រាយការណ៍ការងារនេះ"
        text="អ្នកគ្រប់គ្រងនឹងពិនិត្យ។ ក្រុមហ៊ុនមិនដឹងថាអ្នកណារាយការណ៍ទេ។"
        reasons={REPORT_REASONS}
      />
    </div>
  );
};

export default JobDetails;
