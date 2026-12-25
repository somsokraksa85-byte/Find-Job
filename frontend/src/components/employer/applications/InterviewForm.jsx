import React, { useState } from "react";
import { CalendarPlus, Loader2 } from "lucide-react";
import FormField from "@/components/common/FormField";
import Segments from "@/components/common/Segments";
import { Button } from "@/components/ui/button";
import { fromInputs, todayInput, toInputs } from "@/lib/interviews";

const PLACES = [
  { value: "office", label: "ជួបផ្ទាល់" },
  { value: "online", label: "អនឡាញ" },
];

/** Plans or changes an interview. `onSave` gets the values for the server and tells whether it worked. */
const InterviewForm = ({ interview, onSave, onCancel }) => {
  const [place, setPlace] = useState(interview?.meeting_link ? "online" : "office");
  const [form, setForm] = useState({
    ...(interview ? toInputs(interview.scheduled_at) : { day: "", time: "09:00" }),
    location: interview?.location || "",
    meeting_link: interview?.meeting_link || "",
    notes: interview?.notes || "",
  });
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const field = (name) => ({
    name,
    value: form[name],
    error: errors[name],
    onChange: (event) => {
      setForm({ ...form, [name]: event.target.value });
      // Day and time share one message
      setErrors({ ...errors, [name === "time" ? "day" : name]: undefined });
    },
  });

  const submit = async (event) => {
    event.preventDefault();
    const online = place === "online";
    const link = form.meeting_link.trim();
    const at = form.day && form.time ? fromInputs(form) : null;
    const moved = !interview || at?.getTime() !== new Date(interview.scheduled_at).getTime();
    const found = {};
    if (!at) found.day = "សូមជ្រើសរើសថ្ងៃ និងម៉ោង";
    else if (moved && at <= Date.now()) found.day = "សូមជ្រើសរើសពេលវេលាខាងមុខ";
    if (online && !/^https?:\/\/\S+\.\S+/i.test(link)) found.meeting_link = "សូមដាក់តំណដែលចាប់ផ្តើមដោយ https://";
    if (!online && !form.location.trim()) found.location = "សូមសរសេរទីកន្លែង";
    setErrors(found);
    if (Object.keys(found).length) return;

    setBusy(true);
    const saved = await onSave({
      // An unchanged time may already be in the past, and the server only takes a time ahead
      ...(moved && { scheduled_at: at.toISOString() }),
      location: online ? null : form.location.trim(),
      meeting_link: online ? link : null,
      notes: form.notes.trim() || null,
    });
    if (!saved) setBusy(false);
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="grid grid-cols-[1.3fr_1fr] gap-3">
        <FormField label="ថ្ងៃ" type="date" min={todayInput()} {...field("day")} />
        <FormField label="ម៉ោង" type="time" {...field("time")} />
      </div>
      <Segments label="របៀបសម្ភាសន៍" options={PLACES} value={place} onChange={setPlace} />
      {place === "online" ? (
        <FormField key="link" label="តំណប្រជុំ" type="url" maxLength={255} placeholder="https://meet.google.com/..." {...field("meeting_link")} />
      ) : (
        <FormField key="place" label="ទីកន្លែង" maxLength={255} placeholder="ឧ. ការិយាល័យ ជាន់ទី 2 ផ្លូវ 271" {...field("location")} />
      )}
      <FormField label="សារទៅបេក្ខជន" type="textarea" optional maxLength={1000} placeholder="ឧ. សូមយកអត្តសញ្ញាណប័ណ្ណមកជាមួយ" {...field("notes")} />
      <div className="flex gap-2">
        <Button type="submit" className="flex-1 h-11 rounded-xl" disabled={busy}>
          {busy ? <Loader2 className="animate-spin" /> : <CalendarPlus />} {interview ? "រក្សាទុក" : "ណាត់ និងជូនដំណឹង"}
        </Button>
        <Button type="button" variant="outline" className="h-11 px-4 rounded-xl" onClick={onCancel}>
          បោះបង់
        </Button>
      </div>
    </form>
  );
};

export default InterviewForm;
