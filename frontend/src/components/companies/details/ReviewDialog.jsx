import React, { useState } from "react";
import { Loader2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const WORDS = ["", "មិនល្អសោះ", "មិនសូវល្អ", "មធ្យម", "ល្អ", "ល្អណាស់"];

const Form = ({ review, onSend }) => {
  const [form, setForm] = useState({ rating: review?.rating || 0, title: review?.title || "", comment: review?.comment || "" });
  const [hover, setHover] = useState(0);
  const [busy, setBusy] = useState(false);
  const shown = hover || form.rating;

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    await onSend({ rating: form.rating, title: form.title.trim() || null, comment: form.comment.trim() });
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="text-center">
        <div role="radiogroup" aria-label="ចំនួនផ្កាយ" className="flex justify-center" onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={form.rating === star}
              aria-label={`${star} ផ្កាយ`}
              onMouseEnter={() => setHover(star)}
              onClick={() => setForm({ ...form, rating: star })}
              className="size-12 grid place-items-center rounded-full cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-blue-400"
            >
              <Star className={`size-9 transition-colors ${star <= shown ? "fill-amber-400 text-amber-400" : "text-slate-300"}`} />
            </button>
          ))}
        </div>
        <p className="mt-1 h-6 font-semibold text-slate-700">{WORDS[shown] || "ចុចលើផ្កាយ"}</p>
      </div>
      <div className="space-y-2">
        <Label htmlFor="review-title" className="text-base font-semibold">
          ចំណងជើង (មិនបង្ខំ)
        </Label>
        <Input id="review-title" maxLength={255} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="h-12 px-4 rounded-xl text-base!" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="review-comment" className="text-base font-semibold">
          មតិរបស់អ្នក
        </Label>
        <Textarea
          id="review-comment"
          placeholder="បរិយាកាសការងារ ការសម្ភាសន៍ ឬអត្ថប្រយោជន៍"
          value={form.comment}
          onChange={(event) => setForm({ ...form, comment: event.target.value })}
          className="min-h-32 max-h-60 px-4 py-3 rounded-xl text-base!"
        />
      </div>
      <Button type="submit" size="xl" disabled={busy || !form.rating || !form.comment.trim()} className="w-full h-12 rounded-xl text-base">
        {busy && <Loader2 className="animate-spin" />} {review ? "រក្សាទុក" : "ផ្ញើការវាយតម្លៃ"}
      </Button>
    </form>
  );
};

/** Write a review, or change the one you wrote */
const ReviewDialog = ({ open, onClose, company, review, onSend }) => (
  <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
    <DialogContent className="sm:max-w-lg max-h-[92dvh] overflow-y-auto rounded-3xl p-6">
      <DialogHeader>
        <DialogTitle className="text-xl font-bold">{review ? "កែការវាយតម្លៃ" : `វាយតម្លៃ ${company.name}`}</DialogTitle>
        <DialogDescription>ឈ្មោះរបស់អ្នកនឹងបង្ហាញជាមួយមតិនេះ</DialogDescription>
      </DialogHeader>
      <Form review={review} onSend={onSend} />
    </DialogContent>
  </Dialog>
);

export default ReviewDialog;
