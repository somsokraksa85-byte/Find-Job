import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Search } from "lucide-react";
import ArticleBody from "@/components/articles/ArticleBody";
import ArticleCard from "@/components/articles/ArticleCard";
import ArticleCover from "@/components/articles/ArticleCover";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { dayLabel } from "@/lib/date";
import { articles } from "@/services/api";

const ArticleDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [found, setFound] = useState(null); // { article, more }
  const [error, setError] = useState(null); // "missing" or "failed"
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    window.scrollTo(0, 0);
    articles
      .getById(id)
      .then((res) => {
        if (!active) return;
        setFound({ article: res.data.data, more: res.data.more });
        setError(null);
      })
      .catch((err) => active && setError(err.response?.status === 404 ? "missing" : "failed"));
    return () => {
      active = false;
    };
  }, [id, attempt]);

  if (error === "missing") {
    return (
      <EmptyState
        mood="search"
        title="រកមិនឃើញអត្ថបទនេះទេ"
        description="អត្ថបទនេះអាចត្រូវបានលាក់ ឬលុប។"
        actionText="អានអត្ថបទផ្សេងទៀត"
        onAction={() => navigate("/tips")}
      />
    );
  }
  if (error) return <ErrorState message="មិនអាចទាញយកអត្ថបទបានទេ" onRetry={() => setAttempt(attempt + 1)} />;
  // The next article is on its way
  if (!found || String(found.article.id) !== id) {
    return (
      <div className="page-width max-w-3xl! py-6 md:py-12 space-y-5" role="status" aria-label="កំពុងផ្ទុក">
        <Skeleton className="h-10 w-2/3 rounded-xl" />
        <Skeleton className="aspect-video rounded-3xl" />
        <Skeleton className="h-60 rounded-3xl" />
      </div>
    );
  }

  const { article, more } = found;
  return (
    <>
      <article className="page-width max-w-3xl! py-5 md:py-12">
        <Link to="/tips" className="min-h-11 inline-flex items-center gap-2 font-bold text-blue-700 hover:underline underline-offset-4 rounded outline-none focus-visible:ring-3 focus-visible:ring-blue-400">
          <ArrowLeft className="size-5" /> គន្លឹះការងារ
        </Link>
        <h1 className="mt-2 text-2xl md:text-4xl font-bold leading-[1.5]! text-slate-900 break-words">{article.title}</h1>
        <p className="mt-2 text-slate-500">{dayLabel(article.published_at)}</p>
        <ArticleCover src={article.cover_url} className="mt-5 md:mt-7 rounded-3xl" />
        <p className="my-6 md:my-8 text-lg md:text-xl leading-relaxed font-semibold text-slate-900 break-words">{article.summary}</p>
        <ArticleBody body={article.body} />
        <div className="mt-10 md:mt-14 p-6 md:p-8 flex max-sm:flex-col sm:items-center justify-between gap-4 rounded-3xl bg-[#1b1340] text-white">
          <p className="text-lg md:text-xl font-bold leading-relaxed">ត្រៀមខ្លួនរួចហើយ? រកការងារដែលសមនឹងអ្នក</p>
          <Button asChild size="xl" className="h-12 rounded-full bg-[#ffc629] text-[#1b1340] hover:bg-[#ffd45c]">
            <Link to="/jobs">
              <Search /> មើលការងារ
            </Link>
          </Button>
        </div>
      </article>
      {more.length > 0 && (
        <section className="page-width pb-4" aria-labelledby="more-title">
          <h2 id="more-title" className="mb-4 md:mb-6 text-xl md:text-3xl font-bold leading-normal! text-slate-900">
            អានបន្ត
          </h2>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
            {more.map((other) => (
              <li key={other.id} className="min-w-0">
                <ArticleCard article={other} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
};

export default ArticleDetails;
