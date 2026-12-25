import React, { useState } from "react";
import { Loader2 } from "lucide-react";
import toast from "react-hot-toast";
import FormField from "@/components/common/FormField";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { errorText } from "@/hooks/useAdminList";
import { educations, experiences } from "@/services/api";
import MonthField from "./MonthField";

/** The two lists of a profile. fields: [name, label, placeholder, required, maxLength] */
export const KINDS = {
  experiences: {
    api: experiences,
    title: "បទពិសោធន៍ការងារ",
    empty: "បន្ថែមការងារ កម្មសិក្សា ឬការងារស្ម័គ្រចិត្តដែលអ្នកធ្លាប់ធ្វើ",
    now: "ខ្ញុំកំពុងធ្វើការនៅទីនេះ",
    text: "អ្វីដែលអ្នកធ្វើ និងលទ្ធផលដែលអ្នកមោទនៈ",
    fields: [
      ["position", "តួនាទី", "ឧទាហរណ៍៖ បុគ្គលិកលក់", true, 255],
      ["company_name", "ក្រុមហ៊ុន", "", true, 255],
    ],
    head: (item) => [item.position, item.company_name],
  },
  educations: {
    api: educations,
    title: "ការសិក្សា",
    empty: "បន្ថែមសាលា សាកលវិទ្យាល័យ ឬវគ្គបណ្តុះបណ្តាល",
    now: "ខ្ញុំកំពុងសិក្សា",
    text: "និទ្ទេស សកម្មភាព ឬគម្រោងសំខាន់ៗ",
    future: 6,
    fields: [
      ["school", "សាលា / សាកលវិទ្យាល័យ", "", true, 255],
      ["degree", "កម្រិត", "ឧទាហរណ៍៖ បរិញ្ញាបត្រ", true, 100],
      ["field_of_study", "មុខជំនាញ", "ឧទាហរណ៍៖ គណនេយ្យ", false, 100],
    ],
    head: (item) => [[item.degree, item.field_of_study].filter(Boolean).join(" · "), item.school],
  },
};

const toMonth = (date) => ({ month: date?.slice(5, 7) || "", year: date?.slice(0, 4) || "" });
const toDate = ({ month, year }) => (month && year ? `${year}-${month}-01` : "");

const HistoryForm = ({ kind, item, onSaved, onClose }) => {
  const { api, fields, now, text, future } = KINDS[kind];
  const [form, setForm] = useState(() => ({
    ...Object.fromEntries([...fields.map(([name]) => name), "description"].map((name) => [name, item?.[name] || ""])),
    start: toMonth(item?.start_date),
    end: toMonth(item?.end_date),
    current: item ? Boolean(item.is_current || !item.end_date) : false,
  }));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined, ...(name === "current" && { end: undefined }) }));
  };

  const save = async (event) => {
    event.preventDefault();
    const { start, end, current, ...texts } = form;
    const found = {};
    fields.forEach(([name, label, , required]) => {
      if (required && !texts[name].trim()) found[name] = `សូមសរសេរ${label}`;
    });
    if (!toDate(start)) found.start = "សូមជ្រើសរើសខែ និងឆ្នាំ";
    if (!current && !toDate(end)) found.end = "សូមជ្រើសរើសខែ និងឆ្នាំ";
    else if (!current && toDate(start) && toDate(end) < toDate(start)) found.end = "ត្រូវតែក្រោយពេលចាប់ផ្តើម";
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    try {
      const values = {
        ...Object.fromEntries(Object.entries(texts).map(([name, value]) => [name, value.trim() || null])),
        start_date: toDate(start),
        end_date: current ? null : toDate(end),
        ...(kind === "experiences" && { is_current: current }),
      };
      await (item ? api.update(item.id, values) : api.create(values));
      toast.success("បានរក្សាទុក");
      await onSaved();
      onClose();
    } catch (err) {
      toast.error(errorText(err, "មិនអាចរក្សាទុកបានទេ"));
      setBusy(false);
    }
  };

  return (
    <form onSubmit={save} noValidate className="space-y-5">
      {fields.map(([name, label, placeholder, required, maxLength]) => (
        <FormField
          key={name}
          name={name}
          label={required ? `${label} *` : label}
          placeholder={placeholder}
          maxLength={maxLength}
          value={form[name]}
          error={errors[name]}
          onChange={(e) => set(name, e.target.value)}
        />
      ))}
      <Label className="gap-3 text-sm font-semibold cursor-pointer">
        <Switch checked={form.current} onCheckedChange={(value) => set("current", value)} className="data-checked:bg-emerald-600" /> {now}
      </Label>
      <div className="grid sm:grid-cols-2 gap-5">
        <MonthField id="start" label="ចាប់ផ្តើម *" value={form.start} error={errors.start} onChange={(value) => set("start", value)} />
        {!form.current && <MonthField id="end" label="បញ្ចប់ *" value={form.end} error={errors.end} future={future} onChange={(value) => set("end", value)} />}
      </div>
      <FormField label="ការពិពណ៌នា" name="description" type="textarea" maxLength={2000} placeholder={text} value={form.description} onChange={(e) => set("description", e.target.value)} />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" size="xl" onClick={onClose}>
          បោះបង់
        </Button>
        <Button type="submit" size="xl" disabled={busy}>
          {busy && <Loader2 className="animate-spin" />} រក្សាទុក
        </Button>
      </div>
    </form>
  );
};

/** Adds or changes one job or school. open: { kind, item } or null */
const HistoryDialog = ({ open, onClose, onSaved }) => {
  // Keeps the form while the dialog fades away
  const [last, setLast] = useState(open);
  if (open && open !== last) setLast(open);
  const shown = open || last;
  return (
    <Dialog open={Boolean(open)} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-3xl p-5 sm:p-7 gap-5">
        {shown && (
          <>
            <div className="pr-8">
              <DialogTitle className="text-xl font-bold">{KINDS[shown.kind].title}</DialogTitle>
              <DialogDescription className="mt-1">{shown.item ? "កែប្រែព័ត៌មាន" : KINDS[shown.kind].empty}</DialogDescription>
            </div>
            <HistoryForm key={`${shown.kind}-${shown.item?.id || "new"}`} {...shown} onSaved={onSaved} onClose={onClose} />
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default HistoryDialog;
