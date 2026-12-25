import React, { useRef, useState } from "react";
import { motion } from "motion/react";
import { Check, CheckCheck, Clock3, Copy, Ellipsis, Pencil, Reply, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ONLY_EMOJI, REACTIONS, canEdit, copyText } from "@/lib/chat";
import { clockTime } from "@/lib/date";
import { MessageFile, MessageQuote, MessageReactions, MessageText } from "../MessageParts";

const SWIPE = 56;
const HOLD = 450;
const isTouch = () => window.matchMedia("(pointer: coarse)").matches;

const Status = ({ item }) => {
  if (!item.mine) return null;
  if (item.pending) return <Clock3 className="size-3.5" aria-label="កំពុងផ្ញើ" />;
  return item.read_at ? <CheckCheck className="size-4" aria-label="បានអាន" /> : <Check className="size-4" aria-label="បានផ្ញើ" />;
};

const Meta = ({ item, className = "", ...props }) => (
  <span className={`inline-flex items-center gap-1 whitespace-nowrap text-xs leading-none select-none ${className}`} {...props}>
    {item.edited_at && "បានកែ"} {clockTime(item.created_at)} <Status item={item} />
  </span>
);

const Tail = ({ mine }) => (
  <svg viewBox="0 0 9 16" aria-hidden="true" className={`absolute bottom-0 w-[9px] h-4 ${mine ? "-right-[8px] text-[#cbbcff]" : "-left-[8px] -scale-x-100 text-white"}`}>
    <path fill="currentColor" d="M0 0c.2 6.500 2.600 11.800 8.300 14.700.9.500.5 1.300-.5 1.300H0z" />
  </svg>
);

/**
 * One message. `last` closes a group from the same person and gets the tail.
 * Answer: swipe left on a phone, double-click on a computer. Menu: tap, hold, right-click or the button beside it.
 */
const TelegramMessage = ({ item, me, partnerId, partnerName, first, last, fresh, term, lit, onReply, onEdit, onDelete, onReact, onPhoto, onJump }) => {
  const { mine, file } = item;
  const [open, setOpen] = useState(false);
  const [touch] = useState(isTouch);
  // A swipe or a long press is not a tap as well
  const swiped = useRef(false);
  const hold = useRef(null);
  const emoji = !file && !item.reply_to && ONLY_EMOJI.test(item.message);
  const photoOnly = file?.image && !item.message;
  const hasReactions = Object.keys(item.reactions || {}).length > 0;
  const overlay = emoji || photoOnly;

  const tap = (event) => {
    if (!touch || item.pending || swiped.current || event.target.closest("a, button")) return;
    setOpen(true);
  };

  const press = (event) => {
    if (!touch || item.pending) return;
    swiped.current = false;
    const { clientX: x, clientY: y } = event;
    let held = false;
    const stop = () => {
      clearTimeout(hold.current);
      ["pointerup", "pointercancel"].forEach((name) => window.removeEventListener(name, stop));
      window.removeEventListener("pointermove", move);
      // Only when the finger is up: else lifting it would choose something in the menu
      if (held) setTimeout(() => setOpen(true));
    };
    const move = (next) => !held && Math.hypot(next.clientX - x, next.clientY - y) > 8 && stop();
    ["pointerup", "pointercancel"].forEach((name) => window.addEventListener(name, stop));
    window.addEventListener("pointermove", move);
    clearTimeout(hold.current);
    hold.current = setTimeout(() => {
      held = true;
      swiped.current = true;
      navigator.vibrate?.(15);
    }, HOLD);
  };

  return (
    <motion.div
      id={`message-${item.id}`}
      drag={touch && !item.pending ? "x" : false}
      dragDirectionLock
      dragSnapToOrigin
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={{ left: 0.4, right: 0 }}
      onDragStart={() => (swiped.current = true)}
      onDragEnd={(_, { offset }) => {
        if (offset.x < -SWIPE) onReply(item);
        setTimeout(() => (swiped.current = false), 50);
      }}
      onDoubleClick={(event) => {
        if (touch || item.pending || event.target.closest("a, button")) return;
        window.getSelection()?.removeAllRanges();
        onReply(item);
      }}
      onContextMenu={(event) => {
        if (item.pending || event.target.closest("a")) return;
        event.preventDefault();
        if (!touch) setOpen(true);
      }}
      className={`group/row relative flex items-end gap-1 px-3 md:px-6 ${first ? "pt-2" : "pt-0.5"} ${mine ? "flex-row-reverse" : ""} before:absolute before:inset-x-0 before:-inset-y-0.5 before:transition-colors before:duration-500 ${
        lit ? "before:bg-blue-600/20" : "before:bg-transparent"
      }`}
    >
      <div
        onClick={tap}
        onPointerDown={press}
        onClickCapture={(event) => {
          if (!swiped.current) return;
          event.preventDefault();
          event.stopPropagation();
        }}
        className={`relative min-w-0 max-w-[85%] pointer-coarse:select-none [-webkit-touch-callout:none] md:max-w-[min(75%,34rem)] text-[15px] leading-relaxed text-slate-900 ${
          fresh ? "motion-safe:animate-in fade-in zoom-in-90 slide-in-from-bottom-3 duration-250" : ""
        } ${mine ? "origin-bottom-right" : "origin-bottom-left"} ${
          emoji
            ? ""
            : `rounded-2xl shadow-[0_1px_1px_rgba(27,19,64,0.14)] ${mine ? "bg-[#cbbcff]" : "bg-white"} ${
                mine ? `${first ? "" : "rounded-tr-md"} ${last ? "rounded-br-none" : "rounded-br-md"}` : `${first ? "" : "rounded-tl-md"} ${last ? "rounded-bl-none" : "rounded-bl-md"}`
              }`
        }`}
      >
        {last && !emoji && <Tail mine={mine} />}
        <div className={emoji ? "pb-6" : photoOnly && !hasReactions && !item.reply_to ? "p-1" : "px-3 py-1.5"}>
          {item.reply_to && (
            <MessageQuote
              item={item.reply_to}
              name={item.reply_to.sender_id === partnerId ? partnerName : "អ្នក"}
              onClick={() => onJump(item.reply_to.id)}
              className="w-full my-1 border-blue-600 bg-blue-600/10 [&_.font-semibold]:text-blue-700"
            />
          )}
          {file && (
            <MessageFile
              file={file}
              onOpen={onPhoto}
              className={file.image ? "rounded-xl" : "py-1"}
            />
          )}
          {item.message && (
            <span className={`wrap-anywhere whitespace-pre-wrap ${emoji ? "text-6xl leading-tight" : ""} ${file ? "block pt-1" : ""}`}>
              <MessageText text={item.message} term={term} />
              {/* Keeps a free place for the time at the end of the last line */}
              {!emoji && !hasReactions && <Meta item={item} aria-hidden="true" className="invisible pl-3 h-3" />}
            </span>
          )}
          {file && !file.image && !item.message && !hasReactions && <span className="block h-4" />}
          {hasReactions && (
            <span className="flex items-end gap-3 pt-1 pb-0.5">
              <MessageReactions reactions={item.reactions} mine={item.reactions[me]} onPick={(one) => onReact(item, one)} />
              {!overlay && <Meta item={item} aria-hidden="true" className="invisible" />}
            </span>
          )}
        </div>
        <Meta
          item={item}
          className={`absolute ${
            overlay
              ? `h-5 px-2 rounded-full bg-[#1b1340]/60 text-white ${emoji ? "bottom-0" : "bottom-2.5"} right-2.5`
              : `bottom-2 right-2.5 ${mine ? "text-blue-700" : "text-slate-500"}`
          }`}
        />
      </div>

      {!item.pending && (
        <DropdownMenu open={open} onOpenChange={setOpen}>
          <DropdownMenuTrigger
            aria-label="ជម្រើសសារ"
            className="relative size-8 mb-0.5 shrink-0 grid place-items-center rounded-full bg-white/80 text-slate-600 opacity-0 pointer-coarse:pointer-events-none group-hover/row:pointer-fine:opacity-100 focus-visible:opacity-100 data-[state=open]:pointer-fine:opacity-100 transition-opacity outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
          >
            <Ellipsis className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align={mine ? "end" : "start"} className="w-auto min-w-64 p-1.5 rounded-2xl" onCloseAutoFocus={(event) => event.preventDefault()}>
            <div className="flex justify-between">
              {REACTIONS.map((one) => (
                <DropdownMenuItem
                  key={one}
                  aria-label={`ប្រតិកម្ម ${one}`}
                  onSelect={() => onReact(item, one)}
                  className={`size-10 p-0 justify-center rounded-full text-2xl cursor-pointer motion-safe:hover:scale-120 transition-transform ${item.reactions?.[me] === one ? "bg-blue-100" : ""}`}
                >
                  {one}
                </DropdownMenuItem>
              ))}
            </div>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => onReply(item)} className="px-3 py-2.5 gap-3 cursor-pointer">
              <Reply /> ឆ្លើយតប
            </DropdownMenuItem>
            {item.message && (
              <DropdownMenuItem onSelect={() => copyText(item.message)} className="px-3 py-2.5 gap-3 cursor-pointer">
                <Copy /> ចម្លង
              </DropdownMenuItem>
            )}
            {canEdit(item) && (
              <DropdownMenuItem onSelect={() => onEdit(item)} className="px-3 py-2.5 gap-3 cursor-pointer">
                <Pencil /> កែសារ
              </DropdownMenuItem>
            )}
            {mine && (
              <DropdownMenuItem variant="destructive" onSelect={() => onDelete(item)} className="px-3 py-2.5 gap-3 cursor-pointer">
                <Trash2 /> លុប
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </motion.div>
  );
};

export default TelegramMessage;
