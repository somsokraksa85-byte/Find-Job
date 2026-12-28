import React from "react";
import ArticleCard from "@/components/articles/ArticleCard";
import SectionHead from "./SectionHead";
import SwipeRow from "./SwipeRow";

/** The 3 newest articles */
const CareerTips = ({ articles }) => {
  if (!articles.length) return null;
  return (
    <section className="py-8 md:py-20 border-t border-slate-200" aria-labelledby="tips-title">
      <div className="page-width">
        <SectionHead id="tips-title" title="គន្លឹះការងារ" text="អានខ្លីៗ ដើម្បីត្រៀមខ្លួនឱ្យបានល្អ" to="/tips" link="អានអត្ថបទទាំងអស់" />
        <SwipeRow className="md:gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <li key={article.id} className="min-w-0">
              <ArticleCard article={article} />
            </li>
          ))}
        </SwipeRow>
      </div>
    </section>
  );
};

export default CareerTips;
