import React, { useState } from "react";
import { Flag, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";

const REASONS = ["ព័ត៌មានមិនពិត", "ពាក្យប្រមាថ ឬអសុរោះ", "មិនទាក់ទងនឹងក្រុមហ៊ុន", "ការផ្សាយពាណិជ្ជកម្ម ឬសារឥតបានការ", "បង្ហាញព័ត៌មានឯកជន"];

const Form = ({ onSend, reasons }) => {
  const [reason, setReason] = useState("");
  const [details, setDetails] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    await onSend({ reason, details: details.trim() });
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <RadioGroup value={reason} onValueChange={setReason} aria-label="មូលហេតុ">
        {reasons.map((item) => (
          <Label
            key={item}
            className={`min-h-11 px-4 py-2 gap-3 rounded-xl border cursor-pointer transition-colors ${
              reason === item ? "border-blue-500 bg-blue-50/60" : "border-slate-200 hover:bg-slate-50"
            }`}
          >
            <RadioGroupItem value={item} /> {item}
          </Label>
        ))}
      </RadioGroup>
      <Textarea
        aria-label="ព័ត៌មានបន្ថែម"
        placeholder="ព័ត៌មានបន្ថែម (មិនបង្ខំ)"
        maxLength={1000}
        value={details}
        onChange={(event) => setDetails(event.target.value)}
        className="min-h-20 max-h-48 px-4 py-3 rounded-xl"
      />
      <Button type="submit" size="xl" disabled={!reason || busy} className="w-full">
        {busy ? <Loader2 className="animate-spin" /> : <Flag />} ផ្ញើរបាយការណ៍
      </Button>
    </form>
  );
};

/** Asks an admin to check a review, or something else with an id when title, text and reasons are given */
const ReportDialog = ({
  review,
  onClose,
  onSend,
  title = "រាយការណ៍មតិនេះ",
  text = "អ្នកគ្រប់គ្រងនឹងពិនិត្យ ហើយអាចលាក់វា។ មតិនេះនៅតែបង្ហាញរហូតដល់ពេលនោះ។",
  reasons = REASONS,
}) => (
  <Dialog open={Boolean(review)} onOpenChange={(open) => !open && onClose()}>
    <DialogContent className="sm:max-w-md max-h-[92dvh] overflow-y-auto rounded-3xl p-6">
      <DialogHeader>
        <DialogTitle className="text-xl font-bold">{title}</DialogTitle>
        <DialogDescription>{text}</DialogDescription>
      </DialogHeader>
      {review && <Form key={review.id} onSend={onSend} reasons={reasons} />}
    </DialogContent>
  </Dialog>
);

export default ReportDialog;
