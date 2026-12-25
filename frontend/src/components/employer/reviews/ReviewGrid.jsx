import React from "react";
import ReviewReply from "@/components/common/ReviewReply";
import Stars from "@/components/common/Stars";
import { ReplyButton, Reviewer, ReviewMenu, ReviewTags } from "./ReviewParts";

const ReviewGrid = ({ reviews, companyName, actions }) => (
  <div className="grid xl:grid-cols-2 gap-4">
    {reviews.map((review) => (
      <article key={review.id} className="min-w-0 flex flex-col bg-white border border-slate-200 rounded-2xl p-5">
        <div className="flex items-start justify-between gap-3">
          <Reviewer review={review} />
          <ReviewMenu review={review} actions={actions} />
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 mt-4">
          <Stars rating={review.rating} className="size-5" />
          <ReviewTags review={review} />
        </div>
        {review.title && <h3 className="mt-3 font-bold text-slate-900 break-words">{review.title}</h3>}
        <p className="mt-2 leading-relaxed text-slate-600 whitespace-pre-line break-words">{review.comment}</p>
        <ReviewReply review={review} companyName={companyName} />
        <div className="mt-auto pt-4">
          <ReplyButton review={review} actions={actions} />
        </div>
      </article>
    ))}
  </div>
);

export default ReviewGrid;
