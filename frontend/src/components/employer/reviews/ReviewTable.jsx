import React from "react";
import { CornerDownRight } from "lucide-react";
import Stars from "@/components/common/Stars";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ReplyButton, Reviewer, ReviewMenu, ReviewTags } from "./ReviewParts";

const ReviewTable = ({ reviews, actions }) => (
  <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
    <Table>
      <TableHeader>
        <TableRow className="bg-slate-50 hover:bg-slate-50 [&_th]:h-11 [&_th]:text-slate-500">
          <TableHead className="pl-5">អ្នកវាយតម្លៃ</TableHead>
          <TableHead>ផ្កាយ</TableHead>
          <TableHead>មតិ</TableHead>
          <TableHead className="w-48" aria-label="ជម្រើស" />
        </TableRow>
      </TableHeader>
      <TableBody>
        {reviews.map((review) => (
          <TableRow key={review.id} className="[&_td]:py-3.5">
            <TableCell className="pl-5 max-w-60">
              <Reviewer review={review} />
            </TableCell>
            <TableCell>
              <Stars rating={review.rating} />
              <div className="mt-2 empty:hidden max-w-44">
                <ReviewTags review={review} />
              </div>
            </TableCell>
            <TableCell className="w-full whitespace-normal">
              {review.title && <p className="font-semibold text-slate-900 line-clamp-1">{review.title}</p>}
              <p className="text-sm leading-relaxed text-slate-600 line-clamp-2 break-words" title={review.comment}>
                {review.comment}
              </p>
              {review.reply && (
                <p className="flex gap-1.5 mt-1.5 text-sm text-blue-700">
                  <CornerDownRight className="size-4 mt-0.5 shrink-0" />
                  <span className="line-clamp-1 break-words" title={review.reply}>
                    {review.reply}
                  </span>
                </p>
              )}
            </TableCell>
            <TableCell className="pr-4">
              <div className="flex justify-end gap-1">
                <ReplyButton review={review} actions={actions} />
                <ReviewMenu review={review} actions={actions} />
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </div>
);

export default ReviewTable;
