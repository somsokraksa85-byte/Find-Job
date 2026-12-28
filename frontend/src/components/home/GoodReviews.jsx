import React from "react";
import { Link } from "react-router-dom";
import Stars from "@/components/common/Stars";
import CompanyLogo from "@/components/companies/CompanyLogo";
import { Reviewer } from "@/components/employer/reviews/ReviewParts";
import SectionHead from "./SectionHead";
import SwipeRow from "./SwipeRow";

/** The newest good reviews. The server sends none until there are 3, and then nothing shows. */
const GoodReviews = ({ reviews }) => {
  if (!reviews.length) return null;
  return (
    <section className="py-8 md:py-20 border-t border-slate-200" aria-labelledby="good-reviews-title">
      <div className="page-width">
        <SectionHead id="good-reviews-title" title="មតិល្អៗពីបេក្ខជន" text="ការវាយតម្លៃ 4 ផ្កាយឡើងទៅ ដែលថ្មីជាងគេ" to="/companies" link="មើលក្រុមហ៊ុនទាំងអស់" />
        <SwipeRow className="md:gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => (
            <li key={review.id} className="min-w-0">
              <Link
                to={`/companies/${review.company.id}`}
                className="h-full p-5 md:p-6 flex flex-col bg-white border border-slate-200 rounded-3xl transition-colors hover:border-blue-300 outline-none focus-visible:ring-3 focus-visible:ring-blue-400 group"
              >
                <span className="flex items-center gap-3">
                  <CompanyLogo company={review.company} className="size-12" />
                  <span className="min-w-0 font-bold text-slate-900 truncate group-hover:text-blue-700">{review.company.name}</span>
                </span>
                <span className="mt-4">
                  <Stars rating={review.rating} className="size-5" />
                </span>
                {review.title && <h3 className="mt-3 text-lg font-bold text-slate-900 line-clamp-1 break-words">{review.title}</h3>}
                <p className="mt-1.5 mb-5 leading-relaxed text-slate-700 line-clamp-4 break-words">{review.comment}</p>
                <div className="mt-auto pt-4 border-t border-slate-100">
                  <Reviewer review={review} />
                </div>
              </Link>
            </li>
          ))}
        </SwipeRow>
      </div>
    </section>
  );
};

export default GoodReviews;
