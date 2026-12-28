import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ArticleCard from "@/components/articles/ArticleCard";
import EmptyState from "@/components/common/EmptyState";
import ErrorState from "@/components/common/ErrorState";
import Pagination from "@/components/common/Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import { articles } from "@/services/api";

const grid = "grid sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5";

/** Career tips */
const Articles = () => {
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number.parseInt(params.get("page"), 10) || 1);
  const [result, setResult] = useState(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    window.scrollTo(0, 0);
    articles
      .getAll({ page })
      .then((res) => {
        if (!active) return;
        setResult(res.data.data);
        setFailed(false);
      })
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [page, attempt]);

  let content;
  if (failed) content = <ErrorState message="មិនអាចទាញយកអត្ថបទបានទេ" onRetry={() => setAttempt(attempt + 1)} />;
  else if (!result)
    content = (
      <div className={grid} role="status" aria-label="កំពុងផ្ទុក">
        {[1, 2, 3].map((key) => (
          <Skeleton key={key} className="h-96 rounded-3xl" />
        ))}
      </div>
    );
  else if (!result.data.length)
    content = (
      <EmptyState
        title="មិនទាន់មានអត្ថបទនៅទីនេះទេ"
        description="សូមត្រឡប់មកមើលម្តងទៀតឆាប់ៗនេះ"
        actionText={page > 1 ? "ទៅទំព័រដំបូង" : undefined}
        onAction={page > 1 ? () => setParams({}) : undefined}
      />
    );
  else
    content = (
      <>
        <ul className={grid}>
          {result.data.map((article) => (
            <li key={article.id} className="min-w-0">
              <ArticleCard article={article} />
            </li>
          ))}
        </ul>
        <Pagination currentPage={result.current_page} totalPages={result.last_page} onPageChange={(next) => setParams(next > 1 ? { page: next } : {})} />
      </>
    );

  return (
    <>
      <section className="-mt-16 md:-mt-20 pt-16 md:pt-20 bg-[#1b1340] text-white">
        <div className="page-width py-8 md:py-14">
          <h1 className="text-[clamp(1.6rem,7.5vw,2.5rem)] lg:text-5xl font-bold leading-[1.45]!">គន្លឹះការងារ</h1>
          <p className="mt-2 md:text-lg text-white/80 leading-relaxed max-w-2xl">អត្ថបទខ្លីៗ អំពី CV ការសម្ភាសន៍ និងការចាប់ផ្តើមការងារថ្មី</p>
        </div>
      </section>
      <div className="page-width py-6 md:py-12">{content}</div>
    </>
  );
};

export default Articles;
