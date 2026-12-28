import React, { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { confirmDialog } from "@/components/common/ConfirmDialog";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import CompanyContact from "@/components/companies/details/CompanyContact";
import CompanyJobs from "@/components/companies/details/CompanyJobs";
import CompanyReviews from "@/components/companies/details/CompanyReviews";
import CompanyTop from "@/components/companies/details/CompanyTop";
import OtherCompanies from "@/components/companies/details/OtherCompanies";
import ReviewDialog from "@/components/companies/details/ReviewDialog";
import SectionTabs from "@/components/companies/details/SectionTabs";
import ReportDialog from "@/components/employer/reviews/ReportDialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/AuthContext";
import { useSettings } from "@/context/SettingsContext";
import { errorText } from "@/hooks/useAdminList";
import { useApplied } from "@/hooks/useAppliedJobs";
import { useFollowedCompanies } from "@/hooks/useFollowedCompanies";
import { useSavedJobs } from "@/hooks/useSavedJobs";
import { copyCompanyLink } from "@/lib/share";
import { companies as companiesApi, reports, reviews as reviewsApi } from "@/services/api";

const REPORT_REASONS = ["ក្រុមហ៊ុនក្លែងក្លាយ", "សុំលុយពីបេក្ខជន", "ព័ត៌មានមិនពិត", "ខ្លឹមសារមិនសមរម្យ", "ផ្សេងៗ"];
const section = "scroll-mt-[calc(9rem+var(--bar))] md:scroll-mt-[calc(10rem+var(--bar))]";
const heading = "mb-4 text-xl md:text-2xl font-bold text-slate-900";

const CompanyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { allow_reviews: reviewsOpen } = useSettings();
  const [company, setCompany] = useState(null);
  const [error, setError] = useState(null); // "missing" or "failed"
  const [writing, setWriting] = useState(false);
  const [reporting, setReporting] = useState(false);
  // Did this person follow when the server counted the followers? null: nothing clicked since then
  const [wasFollowing, setWasFollowing] = useState(null);
  const followed = useFollowedCompanies();
  const saved = useSavedJobs();
  const applied = useApplied();

  const load = useCallback(
    () =>
      companiesApi
        .getById(id)
        .then((res) => {
          setCompany(res.data.data);
          setWasFollowing(null);
          setError(null);
        })
        .catch((err) => setError(err.response?.status === 404 ? "missing" : "failed")),
    [id],
  );

  useEffect(() => {
    setCompany(null);
    setError(null);
    setWasFollowing(null);
    window.scrollTo(0, 0);
    load();
  }, [load]);

  if (error === "missing") {
    return (
      <EmptyState
        mood="search"
        title="ក្រុមហ៊ុននេះមិនបង្ហាញទេ"
        description="ក្រុមហ៊ុននេះអាចត្រូវបានលាក់ ឬលុប។ សូមមើលក្រុមហ៊ុនផ្សេងទៀត។"
        actionText="មើលក្រុមហ៊ុនផ្សេងទៀត"
        onAction={() => navigate("/companies")}
      />
    );
  }
  if (error && !company) return <ErrorState message="មិនអាចទាញយកក្រុមហ៊ុនបានទេ" onRetry={load} />;
  // The next company is on its way
  if (!company || String(company.id) !== id) {
    return (
      <div className="page-width py-4 md:py-8 space-y-6" role="status" aria-label="កំពុងផ្ទុក">
        <Skeleton className="h-80 md:h-[26rem] rounded-3xl" />
        <Skeleton className="h-14 rounded-2xl" />
        <Skeleton className="h-60 rounded-3xl" />
      </div>
    );
  }

  const isSeeker = user?.role === "seeker";
  const isOwner = user?.role === "employer" && company.user_id === user.id;
  const mine = company.reviews.find((review) => isSeeker && review.user_id === user.id);
  // Only people who applied here can write a review. Guests sign in first.
  const mayReview = reviewsOpen && (!user || (isSeeker && (Boolean(mine) || applied.companies.has(company.id))));
  const following = followed.has(company.id);
  const before = wasFollowing ?? following;
  const followers = company.followers_count + (following ? 1 : 0) - (before ? 1 : 0);
  const follow = {
    ...followed,
    toggle: (target) => {
      if (target.id === company.id && wasFollowing === null) setWasFollowing(following);
      return followed.toggle(target);
    },
  };

  const needLogin = (text) => {
    if (user) return false;
    toast(text);
    navigate("/login", { state: { from: `/companies/${id}` } });
    return true;
  };
  const write = () => needLogin("សូមចូលប្រើ ដើម្បីវាយតម្លៃ") || setWriting(true);

  const sendReview = async (values) => {
    try {
      await reviewsApi.create({ company_id: company.id, ...values });
      await load();
      setWriting(false);
      toast.success(mine ? "បានរក្សាទុក" : "អរគុណសម្រាប់ការវាយតម្លៃ!");
    } catch (err) {
      toast.error(errorText(err, "មិនអាចផ្ញើបានទេ សូមព្យាយាមម្តងទៀត"));
    }
  };
  const deleteReview = async (review) => {
    if (!(await confirmDialog("តើអ្នកចង់លុបការវាយតម្លៃរបស់អ្នកមែនទេ?", { action: "លុប" }))) return;
    try {
      await reviewsApi.delete(review.id);
      await load();
      toast.success("បានលុបការវាយតម្លៃ");
    } catch (err) {
      toast.error(errorText(err, "មិនអាចលុបបានទេ"));
    }
  };
  const sendReport = async ({ reason, details }) => {
    try {
      await reports.create({ company_id: company.id, reason, description: details || null });
      toast.success("អរគុណ! យើងនឹងពិនិត្យ");
      setReporting(false);
    } catch (err) {
      if (err.response?.status === 400) {
        toast("អ្នកបានរាយការណ៍ក្រុមហ៊ុននេះរួចហើយ");
        setReporting(false);
      } else toast.error("មិនអាចផ្ញើបានទេ សូមព្យាយាមម្តងទៀត");
    }
  };
  const share = async () => {
    // Phones open their own share menu
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      try {
        await navigator.share({ title: company.name, url: window.location.href });
      } catch {
        // Closed without sharing
      }
    } else copyCompanyLink(company.id);
  };

  return (
    <div className="page-width py-4 md:py-8">
      <CompanyTop
        company={company}
        followed={follow}
        followers={followers}
        isOwner={isOwner}
        onShare={share}
        onReport={!user || isSeeker ? () => needLogin("សូមចូលប្រើ ដើម្បីរាយការណ៍") || setReporting(true) : undefined}
      />
      <SectionTabs
        sections={[
          { id: "about", label: "អំពី" },
          { id: "jobs", label: "ការងារ", count: company.jobs.length },
          { id: "reviews", label: "ការវាយតម្លៃ", count: company.reviews.length },
        ]}
      />
      <div className="grid lg:grid-cols-[minmax(0,1fr)_21rem] xl:grid-cols-[minmax(0,1fr)_24rem] gap-6 md:gap-8 items-start mt-4 md:mt-6">
        <div className="min-w-0 space-y-8 md:space-y-10">
          <section id="about" className={section}>
            <div className="p-5 md:p-6 bg-white border border-slate-200 rounded-3xl">
              <h2 className="text-xl font-bold text-slate-900">អំពីក្រុមហ៊ុន</h2>
              <p className={`mt-3 leading-loose whitespace-pre-line break-words ${company.description ? "text-slate-700" : "text-slate-500"}`}>
                {company.description || "ក្រុមហ៊ុននេះមិនទាន់សរសេរអំពីខ្លួនទេ។"}
              </p>
            </div>
          </section>
          <div className="lg:hidden empty:hidden">
            <CompanyContact company={company} />
          </div>
          <section id="jobs" className={section} aria-labelledby="jobs-title">
            <h2 id="jobs-title" className={heading}>
              ការងារកំពុងបើក
            </h2>
            <CompanyJobs key={company.id} company={company} saved={saved} applied={applied.jobs} />
          </section>
          <section id="reviews" className={section} aria-labelledby="reviews-title">
            <h2 id="reviews-title" className={heading}>
              ការវាយតម្លៃ
            </h2>
            <CompanyReviews
              key={company.id}
              company={company}
              myId={isSeeker ? user.id : null}
              onWrite={mayReview ? write : undefined}
              applyFirst={reviewsOpen && isSeeker && applied.ready && !mayReview}
              onDelete={deleteReview}
            />
          </section>
        </div>
        <aside className="max-lg:hidden sticky top-[calc(10rem+var(--bar))] empty:hidden">
          <CompanyContact company={company} />
        </aside>
      </div>
      <OtherCompanies company={company} followed={follow} />

      <ReviewDialog open={writing} onClose={() => setWriting(false)} company={company} review={mine} onSend={sendReview} />
      <ReportDialog
        review={reporting ? company : null}
        onClose={() => setReporting(false)}
        onSend={sendReport}
        title="រាយការណ៍ក្រុមហ៊ុននេះ"
        text="អ្នកគ្រប់គ្រងនឹងពិនិត្យ។ ក្រុមហ៊ុនមិនដឹងថាអ្នកណារាយការណ៍ទេ។"
        reasons={REPORT_REASONS}
      />
    </div>
  );
};

export default CompanyDetails;
