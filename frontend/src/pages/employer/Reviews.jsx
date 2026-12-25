import React, { useCallback, useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertTriangle, Download, Link2 } from "lucide-react";
import { confirmDialog } from "@/components/common/ConfirmDialog";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import FilterChips from "@/components/common/FilterChips";
import ListSkeleton from "@/components/common/ListSkeleton";
import PageHeader from "@/components/common/PageHeader";
import SearchInput from "@/components/common/SearchInput";
import FilterBar from "@/components/common/manage/FilterBar";
import FilterSelect from "@/components/common/manage/FilterSelect";
import PageFooter from "@/components/common/manage/PageFooter";
import NoReviews from "@/components/employer/reviews/NoReviews";
import ReplyDialog from "@/components/employer/reviews/ReplyDialog";
import ReportDialog from "@/components/employer/reviews/ReportDialog";
import ReviewGrid from "@/components/employer/reviews/ReviewGrid";
import ReviewSummary from "@/components/employer/reviews/ReviewSummary";
import ReviewTable from "@/components/employer/reviews/ReviewTable";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useSettings } from "@/context/SettingsContext";
import { useLiveReload } from "@/hooks/useLive";
import { useManagedRows, useView } from "@/hooks/useManagedRows";
import { useQueryText } from "@/hooks/useQueryText";
import { downloadCsv } from "@/lib/csv";
import { dayKey } from "@/lib/date";
import { copyCompanyLink } from "@/lib/share";
import { employerReviews } from "@/services/api";

const SHOWS = {
  all: { label: "ទាំងអស់", test: () => true },
  waiting: { label: "មិនទាន់ឆ្លើយតប", test: (review) => !review.reply },
  replied: { label: "បានឆ្លើយតប", test: (review) => review.reply },
  low: { label: "ផ្កាយ 1–2", test: (review) => review.rating <= 2 },
  reported: { label: "បានរាយការណ៍", test: (review) => review.reported_at },
};
const newest = (a, b) => new Date(b.created_at) - new Date(a.created_at);
const SORTS = {
  newest: { label: "ថ្មីបំផុត", compare: newest },
  oldest: { label: "ចាស់បំផុត", compare: (a, b) => -newest(a, b) },
  best: { label: "ផ្កាយច្រើនបំផុត", compare: (a, b) => b.rating - a.rating || newest(a, b) },
  worst: { label: "ផ្កាយតិចបំផុត", compare: (a, b) => a.rating - b.rating || newest(a, b) },
};
const PERIODS = [
  [7, "7 ថ្ងៃចុងក្រោយ"],
  [30, "30 ថ្ងៃចុងក្រោយ"],
  [90, "90 ថ្ងៃចុងក្រោយ"],
  [365, "1 ឆ្នាំចុងក្រោយ"],
];
const DAY = 24 * 60 * 60 * 1000;

const saveFile = (list) =>
  downloadCsv(`orkas-reviews-${dayKey(Date.now())}`, [
    ["ថ្ងៃ", "ឈ្មោះ", "ផ្កាយ", "ចំណងជើង", "មតិ", "ចម្លើយ"],
    ...list.map((review) => [dayKey(review.created_at), review.user?.name, review.rating, review.title, review.comment, review.reply]),
  ]);

/** Search, filters and the list itself, for a company that has reviews */
const Manager = ({ company, reviews, setReviews }) => {
  const [params] = useSearchParams();
  const [search, setSearch] = useQueryText();
  const [show, setShow] = useState(() => (SHOWS[params.get("show")] ? params.get("show") : "all"));
  const [stars, setStars] = useState("");
  const [period, setPeriod] = useState("");
  const [sort, setSort] = useState("newest");
  const [view, setView] = useView("reviews-view", "grid");
  const [replying, setReplying] = useState(null);
  const [reporting, setReporting] = useState(null);

  const term = search.trim().toLowerCase();
  const matching = reviews.filter(
    (review) =>
      [review.user?.name, review.title, review.comment, review.reply].some((text) => text?.toLowerCase().includes(term)) &&
      (!stars || review.rating === Number(stars)) &&
      (!period || Date.now() - new Date(review.created_at) < period * DAY),
  );
  const visible = matching.filter(SHOWS[show].test).sort(SORTS[sort].compare);
  const { rows, busy, run, setPage, paging } = useManagedRows(visible, setReviews);
  const filtered = Boolean(term || stars || period) || show !== "all";

  const change = (setter) => (value) => {
    setter(value);
    setPage(1);
  };
  const clear = () => {
    setSearch("");
    setStars("");
    setPeriod("");
    setShow("all");
    setPage(1);
  };

  const sendReply = async (reply) => {
    const saved = await run([replying], async ({ id }) => (await employerReviews.reply(id, reply)).data.data, "បានរក្សាទុកចម្លើយ");
    if (saved) setReplying(null);
  };
  const removeReply = async (review) => {
    if (!(await confirmDialog("តើអ្នកចង់លុបចម្លើយរបស់អ្នកមែនទេ?", { action: "លុប" }))) return;
    run([review], async ({ id }) => (await employerReviews.reply(id, "")).data.data, "បានលុបចម្លើយ");
  };
  const sendReport = async (values) => {
    const sent = await run([reporting], async ({ id }) => (await employerReviews.report(id, values)).data.data, "បានផ្ញើទៅអ្នកគ្រប់គ្រង");
    if (sent) setReporting(null);
  };

  const list = { reviews: rows, companyName: company.name, actions: { busy, reply: setReplying, report: setReporting, removeReply } };

  return (
    <div>
      <ReviewSummary
        reviews={reviews}
        stars={stars}
        onStars={change(setStars)}
        onWaiting={() => {
          clear();
          setShow("waiting");
        }}
      />

      <div className="mt-6">
        <SearchInput value={search} onChange={change(setSearch)} placeholder="ស្វែងរកឈ្មោះ ឬពាក្យក្នុងមតិ" />
        <FilterChips
          value={show}
          onChange={change(setShow)}
          options={Object.entries(SHOWS).map(([value, { label, test }]) => ({ value, label, count: matching.filter(test).length }))}
        />
        <FilterBar view={view} onView={setView} onClear={filtered ? clear : undefined}>
          <FilterSelect label="ផ្កាយ" all="គ្រប់ផ្កាយ" value={stars} onChange={change(setStars)} options={[5, 4, 3, 2, 1].map((star) => [star, `${star} ផ្កាយ`])} />
          <FilterSelect label="រយៈពេល" all="គ្រប់ពេល" value={period} onChange={change(setPeriod)} options={PERIODS} />
          <FilterSelect label="តម្រៀប" value={sort} onChange={change(setSort)} options={Object.entries(SORTS).map(([id, item]) => [id, item.label])} />
          <Button variant="outline" className="h-10 px-4 rounded-xl bg-white" disabled={!visible.length} onClick={() => saveFile(visible)}>
            <Download /> Excel (CSV)
          </Button>
        </FilterBar>

        {rows.length === 0 ? (
          <EmptyState mood="search" title="រកមិនឃើញមតិ" description="គ្មានមតិត្រូវនឹងតម្រងរបស់អ្នកទេ" actionText="សម្អាតតម្រង" onAction={clear} />
        ) : (
          <>
            {/* A table does not fit on phones and tablets, so they always get the cards */}
            {view === "table" && (
              <div className="hidden xl:block">
                <ReviewTable {...list} />
              </div>
            )}
            <div className={view === "table" ? "xl:hidden" : ""}>
              <ReviewGrid {...list} />
            </div>
            <PageFooter {...paging} />
          </>
        )}
      </div>

      <ReplyDialog review={replying} onClose={() => setReplying(null)} onSend={sendReply} />
      <ReportDialog review={reporting} onClose={() => setReporting(null)} onSend={sendReport} />
    </div>
  );
};

const EmployerReviews = () => {
  const { allow_reviews: reviewsOpen } = useSettings();
  const [company, setCompany] = useState(null);
  const [reviews, setReviews] = useState(null);
  const [error, setError] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = (await employerReviews.get()).data;
      setCompany(data.company);
      setReviews(data.reviews);
      setError(false);
    } catch (err) {
      console.error("Error loading reviews:", err);
      setError(true);
    }
  }, []);
  useEffect(() => {
    load();
  }, [load]);
  useLiveReload(load);

  if (error && !reviews) return <ErrorState message="មិនអាចទាញយកការវាយតម្លៃបានទេ" onRetry={load} />;
  if (!reviews) return <ListSkeleton />;

  if (!company)
    return (
      <div>
        <PageHeader title="ការវាយតម្លៃ" />
        <EmptyState title="អ្នកមិនទាន់មានព័ត៌មានក្រុមហ៊ុនទេ" description="សូមបំពេញព័ត៌មានក្រុមហ៊ុនជាមុនសិន ទើបអាចទទួលការវាយតម្លៃបាន" />
        <Button asChild size="xl" className="flex w-fit mx-auto">
          <Link to="/employer/company">បំពេញព័ត៌មានក្រុមហ៊ុន</Link>
        </Button>
      </div>
    );

  const isPublic = company.status === "approved";
  const notice = !isPublic
    ? "ទំព័រក្រុមហ៊ុនរបស់អ្នកមិនបង្ហាញលើគេហទំព័រទេ ដូច្នេះមិនទាន់មានអ្នកណាអាចវាយតម្លៃបានឡើយ។"
    : !reviewsOpen && "អ្នកគ្រប់គ្រងបានបិទការវាយតម្លៃថ្មីជាបណ្តោះអាសន្ន។ អ្នកនៅតែអាចឆ្លើយតបមតិចាស់ៗបាន។";

  return (
    <div>
      <PageHeader title="ការវាយតម្លៃ" description="អ្វីដែលអ្នកស្វែងរកការងារនិយាយអំពីក្រុមហ៊ុនរបស់អ្នក">
        {isPublic && reviews.length > 0 && (
          <Button variant="outline" className="h-10 px-4 rounded-xl bg-white" onClick={() => copyCompanyLink(company.id)}>
            <Link2 /> ចម្លងតំណទំព័រ
          </Button>
        )}
      </PageHeader>
      {notice && (
        <Alert className="mb-5 border-amber-200 bg-amber-50 text-amber-900">
          <AlertTriangle />
          <AlertDescription className="text-amber-900">{notice}</AlertDescription>
        </Alert>
      )}
      {reviews.length === 0 ? (
        <NoReviews company={company} open={isPublic && reviewsOpen} />
      ) : (
        <Manager company={company} reviews={reviews} setReviews={setReviews} />
      )}
    </div>
  );
};

export default EmployerReviews;
