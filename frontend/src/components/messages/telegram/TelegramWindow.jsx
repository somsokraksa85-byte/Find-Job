import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { ArrowLeft, Briefcase, Building2, ChevronDown, ChevronRight, ChevronUp, EllipsisVertical, Info, Pin, PinOff, Search, Upload } from "lucide-react";
import { confirmDialog } from "@/components/common/ConfirmDialog";
import ErrorState from "@/components/common/ErrorState";
import Mascot from "@/components/common/Mascot";
import StatusBadge from "@/components/common/StatusBadge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Spinner } from "@/components/ui/spinner";
import { useThread } from "@/hooks/useThread";
import { MAX_FILES, canEdit, prepareFile, presenceText } from "@/lib/chat";
import { APPLICATION_STATUS } from "@/lib/status";
import ChatAvatar, { chatName } from "../ChatAvatar";
import ChatInfo from "./ChatInfo";
import FilesDialog from "./FilesDialog";
import MessageArea from "./MessageArea";
import PhotoViewer from "./PhotoViewer";
import TelegramComposer from "./TelegramComposer";

const ICON = "size-11 shrink-0 grid place-items-center rounded-full text-slate-600 hover:bg-slate-100 data-[state=open]:bg-slate-100 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-40 disabled:cursor-default";

/** An open chat. `guess` is what is already known about the partner, shown until the server answers. */
const TelegramWindow = ({ me, employer, partnerId, guess, basePath, partnerLabel, quickReplies, draft, onDraft, onSent, onChange, pinned, onPin }) => {
  const navigate = useNavigate();
  const { thread, pending, failed, load, send, remove, edit, react, typing, keyOf } = useThread(partnerId, onChange);
  const [about, setAbout] = useState(null); // the message that is answered or corrected
  const [editText, setEditText] = useState("");
  const [files, setFiles] = useState([]);
  const [dropping, setDropping] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [info, setInfo] = useState(false);
  const [term, setTerm] = useState(null); // null: the search is closed
  const [found, setFound] = useState(0); // 0 is the newest result
  const area = useRef(null);

  const partner = thread?.partner || guess;
  const application = thread?.application;
  const name = chatName(partner);
  const nobody = thread && !partner;
  const applicationPath = employer ? `/employer/applications?q=${encodeURIComponent(partner?.name || "")}` : "/seeker/applications";
  const editing = about?.mode === "edit";
  const items = [
    ...(thread?.items || []).map((item) => ({ ...item, mine: item.sender_id !== partnerId })),
    ...pending.map((item) => ({ ...item, mine: true })),
  ];
  const word = term?.trim().toLowerCase() || "";
  const results = word ? items.filter((item) => item.message.toLowerCase().includes(word)).reverse() : [];

  const cancel = () => setAbout(null);
  const search = (value) => {
    setTerm(value);
    setFound(0);
    const next = value?.trim().toLowerCase();
    const newest = next && items.findLast((item) => item.message.toLowerCase().includes(next));
    if (newest) area.current?.jump(newest.id);
  };
  const step = (move) => {
    const next = found + move;
    if (!results[next]) return;
    setFound(next);
    area.current?.jump(results[next].id);
  };

  // Esc closes one thing after the other, then the chat. Open menus and dialogs take the key first.
  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (term !== null) setTerm(null);
      else if (about) setAbout(null);
      else navigate(basePath);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [term, about, navigate, basePath]);

  const write = (text) => {
    if (editing) return setEditText(text);
    onDraft(text);
    if (text) typing();
  };

  const sendOne = async (message) => {
    try {
      await send(message);
      onSent();
      return true;
    } catch (err) {
      console.error("Error sending message:", err);
      toast.error("ការផ្ញើសារបរាជ័យ សូមព្យាយាមម្តងទៀត");
      return false;
    }
  };
  const handleSend = async (text) => {
    const item = about?.item;
    if (editing) {
      if (!text && !item.file) return;
      if (text !== item.message) {
        try {
          await edit(item.id, text);
        } catch {
          toast.error("មិនអាចកែសារបានទេ");
          return;
        }
      }
      cancel();
      return;
    }
    onDraft("");
    cancel();
    // Nothing gets lost: the text goes back to the box
    if (!(await sendOne({ text, replyTo: item }))) onDraft((now) => now || text);
  };
  const addFiles = async (chosen) => {
    if (files.length + chosen.length > MAX_FILES) toast.error(`ផ្ញើបានតែ ${MAX_FILES} ឯកសារក្នុងមួយលើក`);
    const ready = await Promise.allSettled(chosen.slice(0, MAX_FILES - files.length).map(prepareFile));
    ready.filter(({ reason }) => reason).forEach(({ reason }) => toast.error(reason.message));
    setFiles((now) => [...now, ...ready.filter(({ value }) => value).map(({ value }) => value)]);
  };
  const sendFiles = async (text) => {
    const replyTo = editing ? undefined : about?.item;
    setFiles([]);
    cancel();
    // One after the other, so they arrive in this order. When one fails, the rest comes back.
    for (const [index, attachment] of files.entries()) {
      if (!(await sendOne({ text: index ? "" : text, attachment, replyTo: index ? undefined : replyTo }))) {
        setFiles(files.slice(index));
        return;
      }
    }
  };
  const handleDelete = async (item) => {
    if (!(await confirmDialog("សារនេះនឹងត្រូវលុបសម្រាប់អ្នកទាំងពីរ។", { title: "លុបសារនេះ?", action: "លុប" }))) return;
    try {
      await remove(item.id);
      if (about?.item.id === item.id) cancel();
    } catch {
      toast.error("មិនអាចលុបសារបានទេ");
    }
  };
  const startEdit = (item) => {
    setEditText(item.message);
    setAbout({ mode: "edit", item });
  };

  return (
    <section
      aria-label={`ការសន្ទនាជាមួយ ${name}`}
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes("Files") || nobody) return;
        event.preventDefault();
        setDropping(true);
      }}
      onDragLeave={(event) => !event.currentTarget.contains(event.relatedTarget) && setDropping(false)}
      onDrop={(event) => {
        if (!dropping) return;
        event.preventDefault();
        setDropping(false);
        addFiles([...event.dataTransfer.files]);
      }}
      className="relative max-md:fixed max-md:inset-x-0 max-md:top-0 max-md:h-[100dvh] max-md:z-50 bg-white flex flex-col min-w-0 min-h-0 max-md:motion-safe:animate-in max-md:slide-in-from-right duration-200"
    >
      <header className="relative z-20 flex items-center gap-1 px-1.5 md:px-3 h-15 shrink-0 bg-white border-b border-slate-200">
        <Link to={basePath} aria-label="ត្រឡប់ទៅបញ្ជីសារ" className={`${ICON} @2xl:hidden`}>
          <ArrowLeft className="size-6" />
        </Link>
        {term === null ? (
          <>
            <button
              type="button"
              onClick={() => setInfo(true)}
              disabled={!partner}
              className="min-w-0 flex-1 flex items-center gap-3 md:px-2 py-1 rounded-xl text-left cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <ChatAvatar chat={partner} className="size-11" />
              <span className="min-w-0">
                <span role="heading" aria-level={2} className="block truncate font-bold leading-snug text-slate-900">
                  {name}
                </span>
                <span role="status" className={`block truncate text-sm leading-snug ${partner?.typing || partner?.online ? "text-blue-700" : "text-slate-500"}`}>
                  {presenceText(partner, partnerLabel)}
                  {partner?.typing && <span className="motion-safe:animate-pulse"> •••</span>}
                </span>
              </span>
            </button>
            <button type="button" aria-label="ស្វែងរកក្នុងការសន្ទនា" title="ស្វែងរក" disabled={!items.length} onClick={() => setTerm("")} className={ICON}>
              <Search className="size-5" />
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger aria-label="ជម្រើសការសន្ទនា" disabled={!partner} className={ICON}>
                <EllipsisVertical className="size-5" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 p-1.5 rounded-2xl">
                <DropdownMenuItem onSelect={() => setInfo(true)} className="px-3 py-2.5 gap-3 cursor-pointer">
                  <Info /> ព័ត៌មាន និងឯកសារ
                </DropdownMenuItem>
                {thread?.items.length > 0 && (
                  <DropdownMenuItem onSelect={() => onPin({ id: partnerId, pinned })} className="px-3 py-2.5 gap-3 cursor-pointer">
                    {pinned ? <PinOff /> : <Pin />} {pinned ? "ឈប់ខ្ទាស់" : "ខ្ទាស់នៅខាងលើ"}
                  </DropdownMenuItem>
                )}
                {partner?.company_id && (
                  <DropdownMenuItem asChild className="px-3 py-2.5 gap-3 cursor-pointer">
                    <Link to={`/companies/${partner.company_id}`}>
                      <Building2 /> មើលក្រុមហ៊ុន
                    </Link>
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        ) : (
          <>
            <button type="button" aria-label="បិទការស្វែងរក" onClick={() => setTerm(null)} className={`${ICON} max-md:hidden`}>
              <ArrowLeft className="size-5" />
            </button>
            <input
              autoFocus
              value={term}
              onChange={(event) => search(event.target.value)}
              onKeyDown={(event) => event.key === "Enter" && step(event.shiftKey ? -1 : 1)}
              aria-label="ពាក្យដែលត្រូវរក"
              placeholder="ស្វែងរកសារ"
              className="min-w-0 flex-1 h-11 px-4 rounded-full bg-slate-100 outline-none text-base"
            />
            <span role="status" className="shrink-0 px-2 text-sm text-slate-500">
              {word && (results.length ? `${found + 1}/${results.length}` : "រកមិនឃើញ")}
            </span>
            <button type="button" aria-label="សារចាស់ជាង" disabled={!results[found + 1]} onClick={() => step(1)} className={ICON}>
              <ChevronUp className="size-5" />
            </button>
            <button type="button" aria-label="សារថ្មីជាង" disabled={!found} onClick={() => step(-1)} className={ICON}>
              <ChevronDown className="size-5" />
            </button>
            <button type="button" onClick={() => setTerm(null)} className="md:hidden h-11 px-2 font-semibold text-blue-700 cursor-pointer">
              បិទ
            </button>
          </>
        )}
      </header>

      {application && (
        <Link to={applicationPath} className="relative z-20 flex items-center gap-2.5 px-4 md:px-5 h-11 shrink-0 bg-white hover:bg-slate-50 border-b border-slate-200 text-sm">
          <Briefcase className="size-4 shrink-0 text-blue-700" />
          <span className="min-w-0 flex-1 truncate font-semibold text-slate-900">{application.job.title}</span>
          <StatusBadge map={APPLICATION_STATUS} status={application.status} />
          <ChevronRight className="size-4 shrink-0 text-slate-400" />
        </Link>
      )}

      {failed ? (
        <div className="flex-1">
          <ErrorState message="មិនអាចទាញយកសារសន្ទនាបានទេ" onRetry={load} />
        </div>
      ) : !thread ? (
        <div className="flex-1 grid place-items-center chat-wallpaper" aria-busy="true">
          <Spinner className="size-8 text-blue-600" />
        </div>
      ) : (
        <MessageArea
          ref={area}
          items={items}
          keyOf={keyOf}
          oldIds={thread.oldIds}
          firstUnread={thread.firstUnread}
          me={me}
          partnerId={partnerId}
          partnerName={name}
          term={word}
          onReply={(item) => setAbout({ mode: "reply", item, name: item.mine ? "ខ្លួនឯង" : name })}
          onEdit={startEdit}
          onDelete={handleDelete}
          onReact={(item, emoji) => react(item.id, emoji).catch(() => toast.error("មិនអាចដាក់ប្រតិកម្មបានទេ"))}
          onPhoto={setPhoto}
        >
          {items.length === 0 && (
            <div className="m-auto w-72 max-w-[calc(100%-2rem)] p-5 rounded-3xl bg-white/85 text-center">
              <Mascot mood={nobody ? "search" : "party"} className="size-20 mx-auto mb-3" />
              <p className="font-bold text-slate-900">{nobody ? "រកមិនឃើញអ្នកប្រើនេះទេ" : "មិនទាន់មានសារនៅទីនេះទេ"}</p>
              {!nobody && (
                <>
                  <p className="mt-1 text-sm text-slate-600">សរសេរសារ ឬចុចដើម្បីស្វាគមន៍</p>
                  <button type="button" aria-label="ផ្ញើ 👋" onClick={() => sendOne({ text: "👋" })} className="mt-2 text-6xl cursor-pointer motion-safe:hover:rotate-12 transition-transform">
                    👋
                  </button>
                </>
              )}
            </div>
          )}
        </MessageArea>
      )}

      {thread && !nobody && (
        <TelegramComposer
          value={editing ? editText : draft}
          onChange={write}
          onSend={handleSend}
          onFiles={addFiles}
          onEditLast={() => {
            const mine = items.findLast(canEdit);
            if (mine) startEdit(mine);
          }}
          about={about}
          onCancel={cancel}
          quickReplies={quickReplies}
          fileLabel={employer ? "ឯកសារ" : "ឯកសារ ឬ CV"}
        />
      )}

      {dropping && (
        <div className="absolute inset-3 z-30 grid place-items-center rounded-3xl border-3 border-dashed border-blue-600 bg-white/90 text-blue-700 pointer-events-none">
          <p className="text-center text-lg font-bold">
            <Upload className="size-10 mx-auto mb-2" /> ទម្លាក់ឯកសារនៅទីនេះ
          </p>
        </div>
      )}
      {files.length > 0 && (
        <FilesDialog
          files={files}
          name={name}
          onRemove={(entry) => setFiles(files.filter((one) => one !== entry))}
          onClose={() => setFiles([])}
          onSend={sendFiles}
        />
      )}
      <ChatInfo partner={partner} partnerLabel={partnerLabel} application={application} applicationPath={applicationPath} items={items} open={info} onClose={() => setInfo(false)} onPhoto={setPhoto} />
      {photo && <PhotoViewer file={photo} onClose={() => setPhoto(null)} />}
    </section>
  );
};

export default TelegramWindow;
