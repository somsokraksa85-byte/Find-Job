import React from "react";
import { Link } from "react-router-dom";
import { dayLabel } from "@/lib/date";
import ArticleCover from "./ArticleCover";

const ArticleCard = ({ article }) => (
  <Link
    to={`/tips/${article.id}`}
    className="h-full flex flex-col overflow-hidden bg-white border border-slate-200 rounded-3xl transition-colors hover:border-blue-300 outline-none focus-visible:ring-3 focus-visible:ring-blue-400 group"
  >
    <ArticleCover src={article.cover_url} />
    <span className="flex-1 flex flex-col p-5 md:p-6">
      <span className="text-lg md:text-xl font-bold leading-relaxed text-slate-900 line-clamp-2 break-words group-hover:text-blue-700">{article.title}</span>
      <span className="mt-1.5 mb-4 leading-relaxed text-slate-600 line-clamp-3 break-words">{article.summary}</span>
      <span className="mt-auto text-sm text-slate-500">{dayLabel(article.published_at)}</span>
    </span>
  </Link>
);

export default ArticleCard;
