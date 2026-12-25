import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff, Trash2 } from "lucide-react";
import { adminReviews, reviews } from "../../services/api";
import { useAdminList } from "../../hooks/useAdminList";
import { confirmDialog } from "../../components/common/ConfirmDialog";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import FilterChips from "../../components/common/FilterChips";
import ListSkeleton from "../../components/common/ListSkeleton";
import PageHeader from "../../components/common/PageHeader";
import ReviewReply from "../../components/common/ReviewReply";
import Stars from "../../components/common/Stars";
import StatusBadge from "../../components/common/StatusBadge";
import { Button } from "@/components/ui/button";
import { REVIEW_STATUS } from "@/lib/status";

const AdminReviews = () => {
  const { list, error, reload, act } = useAdminList(async () => (await adminReviews.getAll()).data?.data);
  const [filter, setFilter] = useState("all");

  if (error) return <ErrorState message="មិនអាចទាញយកការវាយតម្លៃបានទេ" onRetry={reload} />;
  if (!list) return <ListSkeleton />;

  const tests = {
    all: () => true,
    visible: (review) => review.status !== "rejected",
    hidden: (review) => review.status === "rejected",
    low: (review) => review.rating <= 2,
  };
  const labels = { all: "ទាំងអស់", visible: "កំពុងបង្ហាញ", hidden: "បានលាក់", low: "ផ្កាយ ១-២" };
  const visible = list.filter(tests[filter]);

  const handleDelete = async (review) => {
    if (!(await confirmDialog("តើអ្នកចង់លុបការវាយតម្លៃនេះជាអចិន្ត្រៃយ៍មែនទេ?", { action: "លុប" }))) return;
    act(() => adminReviews.delete(review.id), review.id, null, "បានលុបការវាយតម្លៃ");
  };

  return (
    <div>
      <PageHeader title="ការវាយតម្លៃក្រុមហ៊ុន" description="លាក់ ឬលុបមតិដែលមិនសមរម្យ" />
      <FilterChips
        value={filter}
        onChange={setFilter}
        options={Object.entries(labels).map(([value, label]) => ({
          value,
          label,
          count: list.filter(tests[value]).length,
        }))}
      />

      {visible.length === 0 ? (
        <EmptyState title="មិនមានការវាយតម្លៃ" description="មតិអំពីក្រុមហ៊ុននឹងបង្ហាញនៅទីនេះ" />
      ) : (
        <div className="grid lg:grid-cols-2 gap-4 mt-5">
          {visible.map((review) => {
            const hidden = review.status === "rejected";
            return (
              <article key={review.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      to={`/companies/${review.company_id}`}
                      className="block font-bold text-slate-900 truncate hover:text-blue-600"
                    >
                      {review.company?.name}
                    </Link>
                    <p className="text-sm text-slate-500 truncate">
                      {review.user?.name} · {new Date(review.created_at).toLocaleDateString("km-KH")}
                    </p>
                  </div>
                  <StatusBadge map={REVIEW_STATUS} status={review.status} />
                </div>
                <div className="mt-3">
                  <Stars rating={review.rating} />
                </div>
                {review.title && <p className="mt-3 font-semibold text-slate-900">{review.title}</p>}
                <p className="mt-1 text-slate-600 leading-relaxed whitespace-pre-line break-words">{review.comment}</p>
                <ReviewReply review={review} companyName={review.company?.name} />
                <div className="flex gap-2 mt-auto pt-4">
                  <Button
                    variant="outline"
                    className="h-10 px-3"
                    onClick={() =>
                      act(
                        () => (hidden ? reviews.approve(review.id) : reviews.reject(review.id)),
                        review.id,
                        { status: hidden ? "approved" : "rejected" },
                        hidden ? "កំពុងបង្ហាញលើគេហទំព័រ" : "បានលាក់ពីគេហទំព័រ",
                      )
                    }
                  >
                    {hidden ? <Eye /> : <EyeOff />}
                    {hidden ? "បង្ហាញវិញ" : "លាក់"}
                  </Button>
                  <Button variant="destructive" className="h-10 px-3" onClick={() => handleDelete(review)}>
                    <Trash2 /> លុប
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AdminReviews;
