import React from "react";
import Stars from "@/components/common/Stars";
import Panel from "@/components/overview/Panel";
import { timeAgo } from "@/lib/date";

/** The company's rating and what people wrote last */
const ReviewsCard = ({ rating, total, items, className }) => (
  <Panel className={className} title="ការវាយតម្លៃ" to="/employer/reviews">
    {total === 0 ? (
      <p className="py-10 text-center text-sm text-slate-500">មិនទាន់មានការវាយតម្លៃ</p>
    ) : (
      <>
        <div className="flex items-center gap-3">
          <span className="text-3xl font-bold text-slate-900 leading-none">{rating.toFixed(1)}</span>
          <div>
            <Stars rating={rating} />
            <p className="mt-1 text-sm text-slate-500">ពីមនុស្ស {total} នាក់</p>
          </div>
        </div>
        <ul className="mt-4 divide-y divide-slate-100 border-t border-slate-100 -mb-3">
          {items.map((review) => (
            <li key={review.id} className="py-3">
              <p className="flex items-center justify-between gap-3">
                <span className="font-semibold text-slate-900 truncate">{review.user?.name}</span>
                <Stars rating={review.rating} />
              </p>
              <p className="mt-1 text-sm text-slate-600 line-clamp-2">{review.comment || review.title}</p>
              <p className="mt-1 text-xs text-slate-500">{timeAgo(review.created_at)}</p>
            </li>
          ))}
        </ul>
      </>
    )}
  </Panel>
);

export default ReviewsCard;
