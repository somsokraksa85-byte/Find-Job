import React from "react";
import { FileText } from "lucide-react";
import { messageLine, sizeText } from "@/lib/chat";

const LINK = /(https?:\/\/[^\s<>"]+)/;
const PHOTO_WIDTH = 320;
const PHOTO_HEIGHT = 380;

const marked = (text, term) => {
  if (!term) return text;
  const at = text.toLowerCase().indexOf(term.toLowerCase());
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className="rounded-sm bg-[#ffc629] text-[#1b1340]">{text.slice(at, at + term.length)}</mark>
      {marked(text.slice(at + term.length), term)}
    </>
  );
};

/** Text with links to click. `term` is painted yellow. */
export const MessageText = ({ text, term = "" }) =>
  text.split(LINK).map((part, i) =>
    i % 2 ? (
      <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="underline underline-offset-3 break-all">
        {marked(part, term)}
      </a>
    ) : (
      <React.Fragment key={i}>{marked(part, term)}</React.Fragment>
    ),
  );

/** Photo or file of a message. Without `onOpen` a photo opens in a new tab. */
export const MessageFile = ({ file, onOpen, className = "" }) => {
  if (!file.image) {
    return (
      <a href={file.url} className={`flex items-center gap-3 min-w-0 ${className}`}>
        <span className="size-11 shrink-0 grid place-items-center rounded-full bg-blue-600 text-white">
          <FileText className="size-5" />
        </span>
        <span className="min-w-0 pr-2">
          <span className="block truncate font-semibold">{file.name}</span>
          <span className="block text-sm opacity-70">{sizeText(file.size)}</span>
        </span>
      </a>
    );
  }
  const scale = Math.min(1, PHOTO_WIDTH / file.width, PHOTO_HEIGHT / file.height);
  const photo = (
    <img
      src={file.url}
      alt={file.name}
      draggable={false}
      // The place is ready before the photo is here, so nothing jumps
      style={{ width: Math.max(140, file.width * scale), aspectRatio: `${file.width} / ${file.height}` }}
      className={`block max-w-full min-h-20 object-cover bg-slate-200 ${className}`}
    />
  );
  return onOpen ? (
    <button type="button" aria-label="បើករូបភាព" onClick={() => onOpen(file)} className="block max-w-full cursor-zoom-in outline-none focus-visible:ring-3 focus-visible:ring-blue-400">
      {photo}
    </button>
  ) : (
    <a href={file.url} target="_blank" rel="noopener noreferrer" aria-label="បើករូបភាព" className="block max-w-full">
      {photo}
    </a>
  );
};

/** The message that is answered. With `onClick` it leads there. */
export const MessageQuote = ({ item, name, onClick, className = "" }) => {
  const Tag = onClick ? "button" : "div";
  return (
    <Tag
      type={onClick ? "button" : undefined}
      onClick={onClick}
      className={`flex items-center gap-2 max-w-full min-w-0 pl-2 pr-3 py-1 rounded-md border-l-3 text-left text-sm leading-snug ${onClick ? "cursor-pointer" : ""} ${className}`}
    >
      {item.file?.image && <img src={item.file.url} alt="" className="size-9 shrink-0 rounded object-cover" />}
      <span className="min-w-0">
        <span className="block truncate font-semibold">{name}</span>
        <span className="block truncate opacity-80">{messageLine(item)}</span>
      </span>
    </Tag>
  );
};

/** 👍 2 — `mine` is my own reaction; `onPick` adds or removes it */
export const MessageReactions = ({ reactions, mine, onPick, className = "" }) => {
  const all = Object.values(reactions || {});
  if (!all.length) return null;
  return (
    <span className={`flex flex-wrap gap-1 ${className}`}>
      {[...new Set(all)].map((emoji) => {
        const count = all.filter((one) => one === emoji).length;
        const Tag = onPick ? "button" : "span";
        return (
          <Tag
            key={emoji}
            type={onPick ? "button" : undefined}
            onClick={onPick && (() => onPick(emoji))}
            aria-pressed={onPick ? mine === emoji : undefined}
            className={`h-7 px-2 inline-flex items-center gap-1 rounded-full text-sm motion-safe:animate-in zoom-in-50 duration-200 ${onPick ? "cursor-pointer" : ""} ${
              mine === emoji ? "bg-blue-600 text-white" : "bg-blue-100 text-blue-800"
            }`}
          >
            {emoji}
            {count > 1 && <span className="font-semibold">{count}</span>}
          </Tag>
        );
      })}
    </span>
  );
};
