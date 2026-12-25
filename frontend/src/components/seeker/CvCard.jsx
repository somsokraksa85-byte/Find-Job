import React, { useState } from "react";
import { Check, Download, Eye, FileText, Pencil, Star, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { dayLabel } from "@/lib/date";

const icon = "size-10 rounded-xl";

/** One uploaded CV. actions: { rename, setDefault, download, remove } */
const CvCard = ({ cv, busy, actions }) => {
  const [name, setName] = useState(null);
  const type = (cv.file?.split(".").pop() || "").toUpperCase();
  const save = async (event) => {
    event.preventDefault();
    const next = name.trim();
    if (!next || next === cv.title || (await actions.rename(cv, next))) setName(null);
  };

  return (
    <article className={`min-w-0 flex flex-col p-5 bg-white border rounded-2xl ${cv.is_default ? "border-blue-400 ring-1 ring-blue-400" : "border-slate-200"}`}>
      <div className="flex items-start gap-3.5">
        <span className={`size-12 shrink-0 grid place-items-center rounded-xl ${type === "PDF" ? "bg-rose-50 text-rose-700" : "bg-sky-50 text-sky-700"}`}>
          <FileText className="size-6" />
        </span>
        <div className="min-w-0 flex-1">
          {name === null ? (
            <h2 className="flex items-start gap-1 font-bold text-slate-900">
              <span className="min-w-0 pt-1 break-words line-clamp-2">{cv.title}</span>
              <Button variant="ghost" className="size-8 shrink-0 rounded-lg text-slate-500" aria-label={`ប្តូរឈ្មោះ ${cv.title}`} onClick={() => setName(cv.title)}>
                <Pencil />
              </Button>
            </h2>
          ) : (
            <form onSubmit={save} className="flex gap-1">
              <Input autoFocus aria-label="ឈ្មោះ CV" maxLength={255} value={name} onChange={(e) => setName(e.target.value)} className="h-10" />
              <Button type="submit" className={icon} aria-label="រក្សាទុកឈ្មោះ" disabled={busy}>
                <Check />
              </Button>
              <Button type="button" variant="ghost" className={icon} aria-label="បោះបង់" onClick={() => setName(null)}>
                <X />
              </Button>
            </form>
          )}
          <p className="mt-1 text-sm text-slate-500">
            {[type, dayLabel(cv.created_at)].filter(Boolean).join(" · ")}
          </p>
          {cv.applications_count > 0 && <p className="mt-0.5 text-sm text-slate-500">ប្រើក្នុងពាក្យសុំ {cv.applications_count}</p>}
        </div>
      </div>
      <div className="flex items-center gap-1 mt-auto pt-4">
        {cv.is_default ? (
          <span className="inline-flex items-center gap-1.5 h-10 px-3.5 rounded-xl bg-blue-50 text-sm font-semibold text-blue-700">
            <Star className="size-4 fill-current" /> CV មេ
          </span>
        ) : (
          <Button variant="outline" className="h-10 px-3.5 rounded-xl" disabled={busy} onClick={() => actions.setDefault(cv)}>
            <Star /> ដាក់ជា CV មេ
          </Button>
        )}
        <span className="flex ml-auto">
          {type === "PDF" && cv.file_url && (
            <Button asChild variant="ghost" className={icon}>
              <a href={cv.file_url} target="_blank" rel="noopener noreferrer" aria-label={`មើល ${cv.title}`} title="មើល">
                <Eye />
              </a>
            </Button>
          )}
          {cv.file && (
            <Button variant="ghost" className={icon} aria-label={`ទាញយក ${cv.title}`} title="ទាញយក" disabled={busy} onClick={() => actions.download(cv)}>
              <Download />
            </Button>
          )}
          <Button variant="ghost" className={`${icon} text-rose-600 hover:bg-rose-50 hover:text-rose-700`} aria-label={`លុប ${cv.title}`} title="លុប" disabled={busy} onClick={() => actions.remove(cv)}>
            <Trash2 />
          </Button>
        </span>
      </div>
    </article>
  );
};

export default CvCard;
