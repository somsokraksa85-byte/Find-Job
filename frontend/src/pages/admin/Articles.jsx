import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Eye, EyeOff, Pencil, Plus, Trash2 } from "lucide-react";
import ArticleCover from "@/components/articles/ArticleCover";
import { confirmDialog } from "@/components/common/ConfirmDialog";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import FilterChips from "@/components/common/FilterChips";
import ListSkeleton from "@/components/common/ListSkeleton";
import PageHeader from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { useAdminList } from "@/hooks/useAdminList";
import { dayLabel } from "@/lib/date";
import { adminArticles } from "@/services/api";

const FILTERS = {
  all: ["ទាំងអស់", () => true],
  published: ["កំពុងបង្ហាញ", (article) => article.status === "published"],
  draft: ["បានលាក់", (article) => article.status === "draft"],
};

const AdminArticles = () => {
  const { list, error, reload, act } = useAdminList(async () => (await adminArticles.getAll()).data?.data);
  const [filter, setFilter] = useState("all");

  if (error) return <ErrorState message="មិនអាចទាញយកអត្ថបទបានទេ" onRetry={reload} />;
  if (!list) return <ListSkeleton />;

  const visible = list.filter(FILTERS[filter][1]);
  const toggle = (article) => {
    const status = article.status === "published" ? "draft" : "published";
    act(
      () => adminArticles.update(article.id, { status }),
      article.id,
      { status },
      status === "published" ? "កំពុងបង្ហាញលើគេហទំព័រ" : "បានលាក់ពីគេហទំព័រ",
    );
  };
  const remove = async (article) => {
    if (!(await confirmDialog(`តើអ្នកចង់លុប "${article.title}" ជាអចិន្ត្រៃយ៍មែនទេ?`, { action: "លុប" }))) return;
    act(() => adminArticles.delete(article.id), article.id, null, "បានលុបអត្ថបទ");
  };

  return (
    <div>
      <PageHeader title="គន្លឹះការងារ" description="អត្ថបទដែលជួយអ្នកស្វែងរកការងារ">
        <Button asChild size="xl">
          <Link to="/admin/articles/new">
            <Plus /> សរសេរអត្ថបទ
          </Link>
        </Button>
      </PageHeader>
      <FilterChips
        value={filter}
        onChange={setFilter}
        options={Object.entries(FILTERS).map(([value, [label, test]]) => ({ value, label, count: list.filter(test).length }))}
      />
      {visible.length === 0 ? (
        <EmptyState title="មិនមានអត្ថបទ" description="អត្ថបទដែលអ្នកសរសេរនឹងបង្ហាញនៅទីនេះ" />
      ) : (
        <ul className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4 mt-5">
          {visible.map((article) => {
            const shown = article.status === "published";
            return (
              <li key={article.id} className="flex flex-col overflow-hidden bg-white border border-slate-200 rounded-2xl">
                <ArticleCover src={article.cover_url} className={shown ? "" : "opacity-50"} />
                <div className="flex-1 flex flex-col p-4">
                  <p className="text-sm text-slate-500">
                    <span className={`font-semibold ${shown ? "text-emerald-700" : "text-amber-700"}`}>{shown ? "កំពុងបង្ហាញ" : "បានលាក់"}</span>
                    {" · "}
                    {dayLabel(article.published_at || article.created_at)}
                  </p>
                  <h2 className="mt-1 mb-4 font-bold leading-relaxed text-slate-900 line-clamp-2 break-words">{article.title}</h2>
                  <div className="flex gap-2 mt-auto">
                    <Button asChild variant="outline" className="h-10 px-3 flex-1">
                      <Link to={`/admin/articles/${article.id}`}>
                        <Pencil /> កែប្រែ
                      </Link>
                    </Button>
                    {shown && (
                      <Button asChild variant="outline" className="size-10">
                        <Link to={`/tips/${article.id}`} target="_blank" aria-label={`មើល ${article.title}`} title="មើលលើគេហទំព័រ">
                          <ExternalLink />
                        </Link>
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      className="size-10"
                      aria-label={`${shown ? "លាក់" : "បង្ហាញ"} ${article.title}`}
                      title={shown ? "លាក់" : "បង្ហាញ"}
                      onClick={() => toggle(article)}
                    >
                      {shown ? <EyeOff /> : <Eye />}
                    </Button>
                    <Button variant="destructive" className="size-10" aria-label={`លុប ${article.title}`} title="លុប" onClick={() => remove(article)}>
                      <Trash2 />
                    </Button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default AdminArticles;
