import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Check, CheckCheck, Pin, PinOff, Search, X } from "lucide-react";
import Mascot from "@/components/common/Mascot";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu";
import { chatTime } from "@/lib/date";
import ChatAvatar, { chatName } from "../ChatAvatar";

const TABS = [
  { value: "all", label: "ទាំងអស់" },
  { value: "unread", label: "មិនទាន់អាន" },
];

const LastLine = ({ chat, draft, active }) => {
  if (chat.typing) return <span className={active ? "text-white" : "text-blue-700"}>កំពុងសរសេរ…</span>;
  if (draft && !active)
    return (
      <>
        <span className="text-rose-600">ព្រាង៖ </span>
        {draft}
      </>
    );
  return chat.last_message;
};

const Row = ({ chat, to, active, draft, onPin }) => (
  <ContextMenu>
    <ContextMenuTrigger asChild>
      <Link
        to={to}
        aria-current={active ? "true" : undefined}
        className={`flex items-center gap-3 px-3 py-2 md:rounded-xl select-none [-webkit-touch-callout:none] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 ${
          active ? "bg-blue-600 text-white" : "hover:bg-slate-100 active:bg-slate-100 data-[state=open]:bg-slate-100"
        }`}
      >
        <span className="relative shrink-0">
          <ChatAvatar chat={chat} className="size-14" />
          {chat.online && (
            <span
              title="កំពុងអនឡាញ"
              className={`absolute bottom-0.5 right-0.5 size-3.5 rounded-full bg-emerald-500 ring-2 ${active ? "ring-blue-600" : "ring-white"}`}
            />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <span className={`min-w-0 flex-1 truncate font-semibold ${active ? "" : "text-slate-900"}`}>{chatName(chat)}</span>
            {chat.last_message_mine &&
              (chat.last_message_read ? (
                <CheckCheck aria-label="បានអាន" className={`size-4 shrink-0 ${active ? "" : "text-blue-600"}`} />
              ) : (
                <Check aria-label="បានផ្ញើ" className={`size-4 shrink-0 ${active ? "" : "text-blue-600"}`} />
              ))}
            <span className={`shrink-0 text-xs ${active ? "text-white/80" : "text-slate-500"}`}>{chatTime(chat.last_message_time)}</span>
          </span>
          <span className="flex items-center gap-2 mt-0.5">
            <span className={`min-w-0 flex-1 truncate text-[15px] ${active ? "text-white/85" : "text-slate-500"}`}>
              <LastLine chat={chat} draft={draft} active={active} />
            </span>
            {chat.unread_count > 0 ? (
              <span className={`min-w-6 h-6 px-1.5 shrink-0 grid place-items-center rounded-full text-xs font-bold ${active ? "bg-white text-blue-700" : "bg-blue-600 text-white"}`}>
                {chat.unread_count}
              </span>
            ) : (
              chat.pinned && <Pin aria-label="បានខ្ទាស់" className={`size-4 shrink-0 rotate-45 ${active ? "text-white/80" : "text-slate-400"}`} />
            )}
          </span>
        </span>
      </Link>
    </ContextMenuTrigger>
    <ContextMenuContent className="w-48 p-1.5 rounded-xl">
      <ContextMenuItem onSelect={() => onPin(chat)} className="px-3 py-2.5 gap-3 cursor-pointer">
        {chat.pinned ? <PinOff /> : <Pin />} {chat.pinned ? "ឈប់ខ្ទាស់" : "ខ្ទាស់នៅខាងលើ"}
      </ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
);

/** All chats: search, two folders, pinned ones first. Hold or right-click a chat to pin it. */
const TelegramList = ({ chats, activeId, drafts, basePath, onPin, emptyText, emptyAction }) => {
  const [term, setTerm] = useState("");
  const [tab, setTab] = useState("all");
  const unread = chats.filter((chat) => chat.unread_count > 0).length;
  const visible = chats.filter(
    (chat) =>
      // The open chat stays in the list, also after it was read
      (tab === "all" || chat.unread_count > 0 || chat.id === activeId) &&
      `${chatName(chat)} ${chat.name}`.toLowerCase().includes(term.trim().toLowerCase()),
  );

  return (
    <div className={`flex flex-col min-h-0 bg-white @2xl:border-r border-slate-200 ${activeId ? "md:hidden @2xl:flex" : ""}`}>
      <h1 className="sr-only">សារ</h1>
      <div className="px-3 pt-3 max-md:sticky max-md:top-[calc(4rem+var(--bar,0px))] z-10 bg-white border-b border-slate-200">
        <label className="flex items-center gap-2.5 h-11 px-4 rounded-full bg-slate-100 border-2 border-transparent focus-within:bg-white focus-within:border-blue-600 transition-colors">
          <Search className="size-5 shrink-0 text-slate-500" />
          <input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            enterKeyHint="search"
            aria-label="ស្វែងរកការសន្ទនា"
            placeholder="ស្វែងរក"
            className="w-full min-w-0 h-full bg-transparent outline-none text-base placeholder:text-slate-500"
          />
          {term && (
            <button type="button" aria-label="សម្អាត" onClick={() => setTerm("")} className="-mr-2 size-8 shrink-0 grid place-items-center rounded-full text-slate-500 hover:bg-slate-100 cursor-pointer">
              <X className="size-5" />
            </button>
          )}
        </label>
        <div role="group" aria-label="បង្ហាញ" className="flex gap-1 mt-1.5">
          {TABS.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              aria-pressed={tab === value}
              onClick={() => setTab(value)}
              className={`relative h-11 px-3 inline-flex items-center gap-1.5 text-[15px] font-semibold cursor-pointer outline-none rounded-t-lg focus-visible:bg-slate-100 after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-t-full ${
                tab === value ? "text-blue-700 after:bg-blue-600" : "text-slate-500 hover:text-slate-900"
              }`}
            >
              {label}
              {value === "unread" && unread > 0 && (
                <span className="min-w-5 h-5 px-1.5 grid place-items-center rounded-full bg-blue-600 text-white text-xs">{unread}</span>
              )}
            </button>
          ))}
        </div>
      </div>

      <nav aria-label="ការសន្ទនា" className="flex-1 min-h-0 overflow-y-auto md:p-2 max-md:py-1">
        {visible.map((chat) => (
          <Row key={chat.id} chat={chat} to={`${basePath}?to=${chat.id}`} active={chat.id === activeId} draft={drafts[chat.id]} onPin={onPin} />
        ))}
        {visible.length === 0 && (
          <div className="px-6 py-14 text-center">
            <Mascot mood={chats.length ? "search" : "sleepy"} className="size-24 mx-auto mb-3" />
            <p className="font-bold text-slate-900">
              {!chats.length ? "មិនទាន់មានសារ" : term ? "រកមិនឃើញការសន្ទនា" : "អ្នកបានអានសារទាំងអស់ហើយ"}
            </p>
            {!chats.length && (
              <>
                <p className="mt-1 text-sm text-slate-500">{emptyText}</p>
                {emptyAction}
              </>
            )}
          </div>
        )}
      </nav>
    </div>
  );
};

export default TelegramList;
