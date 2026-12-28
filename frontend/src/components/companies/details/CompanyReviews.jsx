import React, { useState } from "react";
import { Pencil, PenLine, Trash2, X } from "lucide-react";
import Mascot from "@/components/common/Mascot";
import ReviewReply from "@/components/common/ReviewReply";
import Stars from "@/components/common/Stars";
import { Reviewer } from "@/components/employer/reviews/ReviewParts";
import { Button } from "@/components/ui/button";

const STEP = 5;

const Review = ({ review, company, mine, onEdit, onDelete }) => (
  <li className={`p-5 md:p-6 bg-white border rounded-3xl ${mine ? "border-blue-300" : "border-slate-200"}`}>
    <div className="flex items-start justify-between gap-3">
      <Reviewer review={review} />
      {mine && (
        <div className="flex shrink-0 -mr-2 -mt-1">
          <Button variant="ghost" aria-label="កែការវាយតម្លៃរបស់ខ្ញុំ" className="size-11 rounded-full" onClick={onEdit}>
            <Pencil />
          </Button>
          <Button variant="ghost" aria-label="លុបការវាយតម្លៃរបស់ខ្ញុំ" className="size-11 rounded-full text-rose-600" onClick={onDelete}>
            <Trash2 />
          </Button>
        </div>
      )}
    </div>
    <div className="mt-4">
      <Stars rating={review.rating} className="size-5" />
    </div>
    {review.title && <h3 className="mt-3 text-lg font-bold text-slate-900 break-words">{review.title}</h3>}
    <p className="mt-1.5 leading-relaxed text-slate-700 whitespace-pre-line break-words">{review.comment}</p>
    <ReviewReply review={review} companyName={company.name} />
  </li>
);

const ApplyFirst = () => <p className="text-slate-600">ដាក់ពាក្យធ្វើការនៅក្រុមហ៊ុននេះសិន ទើបអាចសរសេរការវាយតម្លៃបាន។</p>;

/**
 * Rating, how many of each star (click to filter) and the reviews.
 * onWrite is missing when this person cannot write one, applyFirst says that an application is what is missing.
 */
const CompanyReviews = ({ company, myId, onWrite, applyFirst, onDelete }) => {
  const [stars, setStars] = useState(0);
  const [shown, setShown] = useState(STEP);
  const reviews = company.reviews || [];
  const isMine = (review) => Boolean(myId) && review.user_id === myId;
  const mine = reviews.find(isMine);

  if (!reviews.length) {
    return (
      <div className="flex max-sm:flex-col items-center gap-4 p-6 bg-white border border-slate-200 rounded-3xl max-sm:text-center">
        <Mascot mood="happy" className="size-24 shrink-0" />
        <div className="flex-1">
          <p className="text-lg font-bold text-slate-900">មិនទាន់មានការវាយតម្លៃទេ</p>
          {applyFirst ? <ApplyFirst /> : <p className="text-slate-600">ធ្លាប់ធ្វើការ ឬសម្ភាសន៍នៅទីនេះ? ប្រាប់អ្នកដទៃផង។</p>}
        </div>
        {onWrite && (
          <Button size="xl" className="h-12 rounded-full" onClick={onWrite}>
            <PenLine /> សរសេរការវាយតម្លៃ
          </Button>
        )}
      </div>
    );
  }

  const list = reviews.filter((review) => !stars || review.rating === stars).sort((a, b) => isMine(b) - isMine(a));
  return (
    <>
      <div className="grid sm:grid-cols-[auto_minmax(0,1fr)] items-center gap-x-10 gap-y-5 p-5 md:p-6 bg-white border border-slate-200 rounded-3xl">
        <div className="flex sm:flex-col items-center max-sm:justify-center gap-x-4 gap-y-2 sm:text-center">
          <p className="text-5xl md:text-6xl font-bold leading-none text-slate-900">{Number(company.average_rating).toFixed(1)}</p>
          <div>
            <Stars rating={company.average_rating} className="size-5" />
            <p className="mt-1 text-sm text-slate-600">{reviews.length} មតិ</p>
          </div>
        </div>
        <ul>
          {[5, 4, 3, 2, 1].map((star) => {
            const count = reviews.filter((review) => review.rating === star).length;
            return (
              <li key={star}>
                <button
                  type="button"
                  disabled={!count}
                  aria-pressed={stars === star}
                  aria-label={`${star} ផ្កាយ៖ ${count} មតិ`}
                  onClick={() => {
                    setStars(stars === star ? 0 : star);
                    setShown(STEP);
                  }}
                  className={`w-full h-10 px-2 flex items-center gap-3 rounded-xl transition-colors outline-none focus-visible:ring-3 focus-visible:ring-blue-400 enabled:cursor-pointer ${
                    stars === star ? "bg-blue-50 font-bold text-blue-700" : "text-slate-700 enabled:hover:bg-slate-50"
                  }`}
                >
                  <span className="w-8 shrink-0 text-left font-semibold">{star} ★</span>
                  <span className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden" aria-hidden="true">
                    <span className="block h-full rounded-full bg-amber-400" style={{ width: `${(count / reviews.length) * 100}%` }} />
                  </span>
                  <span className="w-7 shrink-0 text-right tabular-nums">{count}</span>
                </button>
              </li>
            );
          })}
        </ul>
        {onWrite && !mine && (
          <Button size="xl" className="sm:col-span-2 h-12 rounded-xl text-base" onClick={onWrite}>
            <PenLine /> សរសេរការវាយតម្លៃ
          </Button>
        )}
      </div>
      {applyFirst && (
        <div className="mt-3 px-2">
          <ApplyFirst />
        </div>
      )}
      {stars > 0 && (
        <button type="button" onClick={() => setStars(0)} className="mt-4 h-10 pl-4 pr-3 inline-flex items-center gap-1.5 rounded-full bg-blue-100 font-semibold text-blue-800 hover:bg-blue-200 cursor-pointer">
          {stars} ផ្កាយ <X className="size-4" />
        </button>
      )}
      <ul className="grid gap-4 mt-4">
        {list.slice(0, shown).map((review) => (
          <Review key={review.id} review={review} company={company} mine={isMine(review)} onEdit={onWrite} onDelete={() => onDelete(review)} />
        ))}
      </ul>
      {list.length > shown && (
        <Button variant="outline" size="xl" className="w-full mt-4 h-12 rounded-xl bg-white text-base" onClick={() => setShown(shown + STEP)}>
          មើលមតិបន្ថែម
        </Button>
      )}
    </>
  );
};

export default CompanyReviews;
