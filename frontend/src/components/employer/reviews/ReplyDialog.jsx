import React, { useState } from "react";
import { Globe, Loader2, SendHorizontal } from "lucide-react";
import Stars from "@/components/common/Stars";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";

const MAX = 1000;
const IDEAS = {
  good: [
    "សូមអរគុណច្រើនសម្រាប់មតិដ៏ល្អរបស់អ្នក! យើងរីករាយណាស់ដែលបានស្គាល់អ្នក។",
    "សូមអរគុណសម្រាប់ការគាំទ្រ! ក្រុមការងាររបស់យើងនឹងបន្តខិតខំឱ្យកាន់តែប្រសើរ។",
  ],
  bad: [
    "សូមអរគុណសម្រាប់មតិរបស់អ្នក។ យើងសូមអភ័យទោស ហើយនឹងកែលម្អចំណុចនេះ។",
    "សូមអភ័យទោសចំពោះបទពិសោធន៍នេះ។ សូមផ្ញើសារមកយើង ដើម្បីយើងអាចជួយដោះស្រាយ។",
  ],
};

const Form = ({ review, onSend }) => {
  const [text, setText] = useState(review.reply || "");
  const [busy, setBusy] = useState(false);
  const ready = text.trim() && text.trim() !== review.reply;

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    await onSend(text.trim());
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="space-y-4 min-w-0">
      <div className="p-4 rounded-2xl bg-slate-50">
        <Stars rating={review.rating} />
        <p className="mt-2 max-h-32 overflow-y-auto text-sm leading-relaxed text-slate-700 whitespace-pre-line break-words">{review.comment}</p>
      </div>
      <div>
        <p className="mb-2 text-sm font-semibold text-slate-700">គំរូចម្លើយ</p>
        <div className="space-y-2">
          {IDEAS[review.rating >= 4 ? "good" : "bad"].map((idea) => (
            <button
              key={idea}
              type="button"
              onClick={() => setText(idea)}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-left text-sm leading-relaxed text-slate-600 hover:border-blue-300 hover:bg-blue-50/50 transition-colors cursor-pointer"
            >
              {idea}
            </button>
          ))}
        </div>
      </div>
      <div>
        <Textarea
          autoFocus
          aria-label="ចម្លើយរបស់អ្នក"
          placeholder="សរសេរចម្លើយរបស់អ្នក..."
          maxLength={MAX}
          value={text}
          onChange={(event) => setText(event.target.value)}
          className="min-h-28 max-h-60 px-4 py-3 rounded-xl"
        />
        <p className="flex justify-between gap-3 mt-2 text-xs text-slate-500">
          <span className="flex items-center gap-1.5">
            <Globe className="size-3.5" /> គ្រប់គ្នាអាចឃើញចម្លើយនេះ
          </span>
          <span className="tabular-nums">
            {text.length} / {MAX}
          </span>
        </p>
      </div>
      <Button type="submit" size="xl" disabled={!ready || busy} className="w-full">
        {busy ? <Loader2 className="animate-spin" /> : <SendHorizontal />}
        {review.reply ? "រក្សាទុកចម្លើយ" : "ផ្ញើចម្លើយ"}
      </Button>
    </form>
  );
};

/** Writes or changes the public answer. `onSend` returns when the server answered. */
const ReplyDialog = ({ review, onClose, onSend }) => (
  <Dialog open={Boolean(review)} onOpenChange={(open) => !open && onClose()}>
    <DialogContent className="sm:max-w-lg max-h-[92dvh] overflow-y-auto rounded-3xl p-6">
      <DialogHeader>
        <DialogTitle className="text-xl font-bold">{review?.reply ? "កែចម្លើយ" : "ឆ្លើយតប"}</DialogTitle>
        <DialogDescription>មតិរបស់ {review?.user?.name}</DialogDescription>
      </DialogHeader>
      {review && <Form key={review.id} review={review} onSend={onSend} />}
    </DialogContent>
  </Dialog>
);

export default ReplyDialog;
