import React, { useState } from "react";
import { FileText, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { sizeText } from "@/lib/chat";

/** Look at the photos and files once more, and write something with them. files: from prepareFile */
const FilesDialog = ({ files, name, onRemove, onClose, onSend }) => {
  const [text, setText] = useState("");
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md p-5 rounded-2xl grid-cols-[minmax(0,1fr)]">
        <DialogTitle className="text-lg font-bold">ផ្ញើ {files.length > 1 ? `${files.length} ឯកសារ` : files[0].preview.image ? "រូបភាព" : "ឯកសារ"}</DialogTitle>
        <DialogDescription className="sr-only">ផ្ញើទៅ {name}</DialogDescription>
        <ul className={`max-h-[45dvh] overflow-y-auto grid gap-2 ${files.length > 1 ? "grid-cols-2" : ""}`}>
          {files.map((entry) => (
            <li key={entry.preview.url} className={`relative min-w-0 ${entry.preview.image ? "" : "col-span-full"}`}>
              {entry.preview.image ? (
                <img src={entry.preview.url} alt={entry.preview.name} className={`w-full rounded-xl bg-slate-100 ${files.length > 1 ? "h-36 object-cover" : "max-h-[42dvh] object-contain"}`} />
              ) : (
                <div className="flex items-center gap-3 p-3 pr-12 rounded-xl bg-slate-100">
                  <span className="size-11 shrink-0 grid place-items-center rounded-full bg-blue-600 text-white">
                    <FileText className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-base">{entry.preview.name}</span>
                    <span className="text-slate-500">{sizeText(entry.preview.size)}</span>
                  </span>
                </div>
              )}
              {files.length > 1 && (
                <button type="button" aria-label={`ដក ${entry.preview.name}`} onClick={() => onRemove(entry)} className="absolute top-1.5 right-1.5 size-9 grid place-items-center rounded-full bg-[#1b1340]/70 text-white cursor-pointer">
                  <X className="size-4" />
                </button>
              )}
            </li>
          ))}
        </ul>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSend(text.trim());
          }}
          className="grid gap-4"
        >
          <input
            autoFocus
            value={text}
            maxLength={5000}
            onChange={(event) => setText(event.target.value)}
            aria-label="អត្ថបទជាមួយឯកសារ"
            placeholder="សរសេរអ្វីមួយ (មិនបង្ខំ)"
            className="w-full h-12 px-1 border-b-2 border-slate-200 focus:border-blue-600 outline-none text-base"
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" className="h-11 px-5 rounded-xl text-base" onClick={onClose}>
              បោះបង់
            </Button>
            <Button type="submit" className="h-11 px-6 rounded-xl text-base">
              ផ្ញើ
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default FilesDialog;
