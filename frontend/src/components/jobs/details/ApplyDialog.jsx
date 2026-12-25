import React, { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Loader2, Send, Sparkles } from "lucide-react";
import CvUpload from "@/components/seeker/CvUpload";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { errorText } from "@/hooks/useAdminList";
import { dayLabel } from "@/lib/date";
import { applications, resumes } from "@/services/api";

const MAX = 2000;
const NONE = "none";

const example = (job, name) =>
  `សូមជម្រាបសួរក្រុមការងារ ${job.company?.name || ""}\n\nខ្ញុំឈ្មោះ ${name}។ ខ្ញុំចាប់អារម្មណ៍លើការងារ «${job.title}» ហើយជឿថាបទពិសោធន៍របស់ខ្ញុំសមនឹងតួនាទីនេះ។\n\nសូមអរគុណ។ ខ្ញុំរង់ចាំដំណឹងពីលោកអ្នក។`;

const Form = ({ job, user, onSent }) => {
  const [cvs, setCvs] = useState(null);
  const [chosen, setChosen] = useState(NONE);
  const [letter, setLetter] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async (pick) => {
    try {
      const list = (await resumes.getAll()).data.data || [];
      setCvs(list);
      setChosen(String(pick(list)?.id ?? NONE));
    } catch {
      setCvs([]);
    }
  }, []);
  useEffect(() => {
    load((list) => list.find((cv) => cv.is_default) || list[0]);
  }, [load]);

  const send = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await applications.create({ job_id: job.id, resume_id: chosen === NONE ? null : Number(chosen), cover_letter: letter.trim() || null });
      onSent();
    } catch (err) {
      setBusy(false);
      if (err.response?.status === 404) toast.error("ការងារនេះលែងទទួលពាក្យហើយ");
      else toast.error(errorText(err, "មិនអាចផ្ញើពាក្យបានទេ សូមព្យាយាមម្តងទៀត"));
    }
  };

  return (
    <div className="min-w-0 space-y-6">
      <section>
        <h3 className="mb-2.5 font-bold text-slate-900">ជ្រើសរើស CV</h3>
        {!cvs ? (
          <Skeleton className="h-16 rounded-2xl" />
        ) : (
          <>
            {cvs.length > 0 && (
              <RadioGroup value={chosen} onValueChange={setChosen} aria-label="CV" className="mb-3 max-h-60 overflow-y-auto">
                {[...cvs, { id: NONE, title: "ផ្ញើដោយគ្មាន CV" }].map((cv) => {
                  const on = chosen === String(cv.id);
                  return (
                    <Label
                      key={cv.id}
                      className={`min-h-14 px-4 py-2.5 gap-3.5 rounded-2xl border cursor-pointer transition-colors ${on ? "border-blue-600 bg-blue-50/60" : "border-slate-200 hover:bg-slate-50"}`}
                    >
                      <RadioGroupItem value={String(cv.id)} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-base font-semibold text-slate-900 break-words">{cv.title}</span>
                        {cv.created_at && (
                          <span className="block mt-0.5 text-sm font-normal text-slate-600">
                            {[cv.is_default && "CV មេ", dayLabel(cv.created_at)].filter(Boolean).join(" · ")}
                          </span>
                        )}
                      </span>
                    </Label>
                  );
                })}
              </RadioGroup>
            )}
            <CvUpload onSaved={() => load((list) => list.find((cv) => !cvs.some((old) => old.id === cv.id)) || list[0])} />
            {!cvs.length && <p className="mt-2 text-sm text-slate-600">គ្មាន CV ក៏អាចដាក់ពាក្យបាន ប៉ុន្តែមាន CV ល្អជាង។</p>}
          </>
        )}
      </section>
      <form onSubmit={send}>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <Label htmlFor="cover-letter" className="text-base font-bold text-slate-900">
            សារទៅក្រុមហ៊ុន (មិនបង្ខំ)
          </Label>
          {!letter && (
            <Button type="button" variant="ghost" className="h-10 px-3 rounded-lg font-semibold text-blue-700" onClick={() => setLetter(example(job, user.name))}>
              <Sparkles /> ប្រើគំរូ
            </Button>
          )}
        </div>
        <Textarea
          id="cover-letter"
          maxLength={MAX}
          value={letter}
          onChange={(event) => setLetter(event.target.value)}
          placeholder="ហេតុអ្វីអ្នកសមនឹងការងារនេះ?"
          className="min-h-32 max-h-60 px-4 py-3 rounded-2xl text-base!"
        />
        {letter && (
          <p className="mt-1 text-right text-sm text-slate-500 tabular-nums">
            {letter.length} / {MAX}
          </p>
        )}
        <Button type="submit" size="xl" disabled={busy || !cvs} className="w-full h-13 mt-4 rounded-2xl text-base font-bold">
          {busy ? <Loader2 className="animate-spin" /> : <Send />} ផ្ញើពាក្យសុំ
        </Button>
      </form>
    </div>
  );
};

/** Choose or upload a CV, write a few words, send */
const ApplyDialog = ({ open, onOpenChange, job, user, onSent }) => (
  <Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="sm:max-w-lg max-h-[92dvh] overflow-y-auto rounded-3xl p-5 sm:p-6">
      <DialogHeader>
        <DialogTitle className="pr-8 text-xl font-bold">ដាក់ពាក្យសុំការងារ</DialogTitle>
        <DialogDescription className="text-base">
          {job.title} · {job.company?.name}
        </DialogDescription>
      </DialogHeader>
      <Form job={job} user={user} onSent={onSent} />
    </DialogContent>
  </Dialog>
);

export default ApplyDialog;
