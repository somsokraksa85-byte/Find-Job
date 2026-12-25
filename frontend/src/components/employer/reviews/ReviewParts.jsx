import React from "react";
import { Ellipsis, Flag, MessageSquareReply, Pencil, Trash2 } from "lucide-react";
import { UserAvatar } from "@/components/dashboard/AccountMenu";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { dayLabel } from "@/lib/date";

const WEEK = 7 * 24 * 60 * 60 * 1000;
const TAG = "h-6 px-2 inline-flex items-center rounded-full text-xs font-semibold";

export const Reviewer = ({ review }) => (
  <div className="flex items-center gap-3 min-w-0">
    <UserAvatar user={review.user} className="size-11 shrink-0" />
    <div className="min-w-0">
      <p className="font-semibold text-slate-900 truncate">{review.user?.name || "អ្នកស្វែងរកការងារ"}</p>
      <p className="text-sm text-slate-500 truncate">{dayLabel(review.created_at)}</p>
    </div>
  </div>
);

export const ReviewTags = ({ review }) => {
  const fresh = !review.reply && Date.now() - new Date(review.created_at) < WEEK;
  if (!fresh && !review.applied && !review.reported_at) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {fresh && <span className={`${TAG} bg-[#ffc629] text-[#1b1340]`}>ថ្មី</span>}
      {review.applied && <span className={`${TAG} bg-pink-50 text-pink-700`}>ធ្លាប់ដាក់ពាក្យ</span>}
      {review.reported_at && <span className={`${TAG} bg-orange-50 text-orange-700`}>បានរាយការណ៍</span>}
    </div>
  );
};

export const ReplyButton = ({ review, actions }) => (
  <Button
    variant={review.reply ? "outline" : "default"}
    className="h-10 px-4 rounded-xl"
    disabled={actions.busy.has(review.id)}
    onClick={() => actions.reply(review)}
  >
    {review.reply ? <Pencil /> : <MessageSquareReply />}
    {review.reply ? "កែចម្លើយ" : "ឆ្លើយតប"}
  </Button>
);

/** Things that are done less often. Nothing is shown when there is nothing left to do. */
export const ReviewMenu = ({ review, actions }) => {
  if (!review.reply && review.reported_at) return null;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="size-10 rounded-xl" aria-label={`ជម្រើសសម្រាប់មតិរបស់ ${review.user?.name}`}>
          <Ellipsis />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60 p-1.5 rounded-xl">
        {!review.reported_at && (
          <DropdownMenuItem className="px-3 py-2.5 cursor-pointer" onSelect={() => actions.report(review)}>
            <Flag /> រាយការណ៍ទៅអ្នកគ្រប់គ្រង
          </DropdownMenuItem>
        )}
        {review.reply && (
          <DropdownMenuItem variant="destructive" className="px-3 py-2.5 cursor-pointer" onSelect={() => actions.removeReply(review)}>
            <Trash2 /> លុបចម្លើយ
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
