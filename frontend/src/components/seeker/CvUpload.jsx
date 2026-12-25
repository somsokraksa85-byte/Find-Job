import React, { useRef, useState } from "react";
import toast from "react-hot-toast";
import { FileText, FileUp, Loader2, X } from "lucide-react";
import FormField from "@/components/common/FormField";
import { Button } from "@/components/ui/button";
import { errorText } from "@/hooks/useAdminList";
import { resumes } from "@/services/api";

// The server of this computer accepts files up to 2 MB
const MAX_MB = 2;

/** Drop or choose a file, give it a name, send it */
const CvUpload = ({ onSaved }) => {
  const input = useRef(null);
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);

  const take = (picked) => {
    if (!picked) return;
    // Some computers do not know the type of Word files, so the name decides
    if (!/\.(pdf|docx?)$/i.test(picked.name)) return void toast.error("សូមជ្រើសរើសឯកសារ PDF ឬ Word");
    if (picked.size > MAX_MB * 1024 * 1024) return void toast.error(`ឯកសារត្រូវតូចជាង ${MAX_MB}MB`);
    setFile(picked);
    setTitle(picked.name.replace(/\.[^.]+$/, "").slice(0, 255));
  };
  const send = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await resumes.create({ title: title.trim(), file });
      toast.success("បានរក្សាទុក CV");
      setFile(null);
      await onSaved();
    } catch (err) {
      toast.error(errorText(err, "មិនអាចបង្ហោះឯកសារបានទេ"));
    } finally {
      setBusy(false);
    }
  };

  if (file)
    return (
      <form onSubmit={send} className="p-5 rounded-2xl border border-blue-200 bg-blue-50/50 space-y-4">
        <p className="flex items-center gap-3 text-sm font-semibold text-slate-900">
          <FileText className="size-5 shrink-0 text-blue-600" />
          <span className="flex-1 min-w-0 truncate">{file.name}</span>
          <Button type="button" variant="ghost" className="size-10 rounded-xl" aria-label="ដកឯកសារ" disabled={busy} onClick={() => setFile(null)}>
            <X />
          </Button>
        </p>
        <FormField label="ឈ្មោះ CV" name="cv_title" maxLength={255} value={title} onChange={(e) => setTitle(e.target.value)} />
        <Button type="submit" size="xl" disabled={busy || !title.trim()} className="w-full sm:w-auto">
          {busy ? <Loader2 className="animate-spin" /> : <FileUp />} បង្ហោះ
        </Button>
      </form>
    );
  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        take(event.dataTransfer.files[0]);
      }}
    >
      <input
        ref={input}
        type="file"
        hidden
        accept=".pdf,.doc,.docx"
        aria-label="ជ្រើសរើសឯកសារ CV"
        onChange={(event) => {
          take(event.target.files[0]);
          event.target.value = "";
        }}
      />
      <button
        type="button"
        onClick={() => input.current.click()}
        className={`w-full py-8 px-4 flex flex-col items-center gap-2 rounded-2xl border-2 border-dashed text-center transition-colors cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
          dragging ? "border-blue-500 bg-blue-50" : "border-slate-300 bg-white hover:border-blue-400"
        }`}
      >
        <FileUp className="size-7 text-blue-600" />
        <span className="font-semibold text-slate-900">បង្ហោះ CV ថ្មី</span>
        <span className="text-sm text-slate-500">PDF ឬ Word តូចជាង {MAX_MB}MB</span>
      </button>
    </div>
  );
};

export default CvUpload;
