import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Briefcase, Building2, ChevronRight } from "lucide-react";
import Segments from "@/components/common/Segments";
import StatusBadge from "@/components/common/StatusBadge";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { presenceText } from "@/lib/chat";
import { APPLICATION_STATUS } from "@/lib/status";
import ChatAvatar, { chatName } from "../ChatAvatar";
import { MessageFile } from "../MessageParts";

const ROW = "flex items-center gap-4 px-5 py-3.5 hover:bg-slate-50 text-slate-900";

/** About the person of a chat: company, my application, and every photo and file that was sent */
const ChatInfo = ({ partner, partnerLabel, application, applicationPath, items, open, onClose, onPhoto }) => {
  const [tab, setTab] = useState("photos");
  const sent = items.filter((item) => item.file && !item.pending).reverse();
  const photos = sent.filter((item) => item.file.image);
  const files = sent.filter((item) => !item.file.image);

  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent className="w-full! sm:max-w-sm! gap-0 overflow-y-auto">
        <div className="flex flex-col items-center px-5 pt-10 pb-5 text-center">
          <ChatAvatar chat={partner} className="size-28 text-4xl" />
          <SheetTitle className="mt-4 text-xl font-bold text-slate-900">{chatName(partner)}</SheetTitle>
          <SheetDescription className={`text-[15px] ${partner?.online ? "text-blue-700" : ""}`}>{presenceText(partner, partnerLabel)}</SheetDescription>
        </div>
        <div className="border-y-8 border-slate-100 divide-y divide-slate-100">
          {partner?.company_name && (
            <p className="px-5 py-3">
              <span className="block text-base text-slate-900">{partner.name}</span>
              <span className="text-sm text-slate-500">{partnerLabel}</span>
            </p>
          )}
          {partner?.company_id && (
            <Link to={`/companies/${partner.company_id}`} className={ROW}>
              <Building2 className="size-5 text-blue-600" /> <span className="flex-1">មើលក្រុមហ៊ុន</span>
              <ChevronRight className="size-4 text-slate-400" />
            </Link>
          )}
          {application && (
            <Link to={applicationPath} className={ROW}>
              <Briefcase className="size-5 shrink-0 text-blue-600" />
              <span className="min-w-0 flex-1 truncate">{application.job.title}</span>
              <StatusBadge map={APPLICATION_STATUS} status={application.status} />
            </Link>
          )}
        </div>
        <div className="p-4">
          <Segments
            label="អ្វីដែលបានផ្ញើ"
            options={[
              { value: "photos", label: `រូបភាព ${photos.length}` },
              { value: "files", label: `ឯកសារ ${files.length}` },
            ]}
            value={tab}
            onChange={setTab}
          />
          {tab === "photos" ? (
            <div className="grid grid-cols-3 gap-1 mt-3">
              {photos.map((item) => (
                <button key={item.id} type="button" aria-label="បើករូបភាព" onClick={() => onPhoto(item.file)} className="aspect-square overflow-hidden rounded-lg cursor-zoom-in outline-none focus-visible:ring-3 focus-visible:ring-blue-400">
                  <img src={item.file.url} alt={item.file.name} loading="lazy" className="size-full object-cover" />
                </button>
              ))}
            </div>
          ) : (
            <div className="mt-3 space-y-1">
              {files.map((item) => (
                <MessageFile key={item.id} file={item.file} className="p-2 rounded-xl hover:bg-slate-100" />
              ))}
            </div>
          )}
          {!(tab === "photos" ? photos : files).length && <p className="py-8 text-center text-slate-500">មិនទាន់មាន</p>}
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default ChatInfo;
