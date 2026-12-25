import React, { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { ArrowDown } from "lucide-react";
import { dayKey, dayLabel } from "@/lib/date";
import TelegramMessage from "./TelegramMessage";

const NEAR = 100;
const GROUP_MINUTES = 10;
const together = (a, b) =>
  a && b && a.mine === b.mine && dayKey(a.created_at) === dayKey(b.created_at) &&
  Math.abs(new Date(b.created_at) - new Date(a.created_at)) < GROUP_MINUTES * 60000;

const byDay = (items) => {
  const days = [];
  items.forEach((item, index) => {
    const key = dayKey(item.created_at);
    if (days.at(-1)?.key !== key) days.push({ key, items: [] });
    days.at(-1).items.push({ item, index });
  });
  return days;
};

/** The messages on their wallpaper. Stays at the end while somebody reads there. `ref.jump(id)` leads to a message. */
const MessageArea = ({ ref, items, keyOf, oldIds, firstUnread, children, ...message }) => {
  const view = useRef(null);
  const content = useRef(null);
  const atEnd = useRef(true);
  const count = useRef(0);
  const [away, setAway] = useState(false);
  const [missed, setMissed] = useState(0);
  const [lit, setLit] = useState(null);

  const toEnd = useCallback((behavior = "auto") => {
    atEnd.current = true;
    view.current?.scrollTo({ top: view.current.scrollHeight, behavior });
  }, []);
  const jump = useCallback((id) => {
    const element = document.getElementById(`message-${id}`);
    if (!element) return;
    atEnd.current = false;
    element.scrollIntoView({ block: "center", behavior: "smooth" });
    setLit(id);
  }, []);
  useImperativeHandle(ref, () => ({ jump }), [jump]);

  useEffect(() => {
    if (!lit) return undefined;
    const timer = setTimeout(() => setLit(null), 1600);
    return () => clearTimeout(timer);
  }, [lit]);

  // Open at the first new message, or at the end
  useLayoutEffect(() => {
    const line = document.getElementById("first-unread");
    if (line) {
      atEnd.current = false;
      line.scrollIntoView({ block: "center" });
    } else toEnd();
  }, [toEnd]);

  useLayoutEffect(() => {
    const added = items.length - count.current;
    const start = count.current === 0;
    count.current = items.length;
    if (start || added <= 0) return;
    if (atEnd.current || items.at(-1).mine) toEnd();
    else setMissed((now) => now + added);
  }, [items, toEnd]);

  // The text box grows, a photo arrives, the keyboard opens: the last message stays in sight
  useEffect(() => {
    const watcher = new ResizeObserver(() => atEnd.current && toEnd());
    watcher.observe(view.current);
    watcher.observe(content.current);
    return () => watcher.disconnect();
  }, [toEnd]);

  const onScroll = () => {
    const { scrollHeight, scrollTop, clientHeight } = view.current;
    const far = scrollHeight - scrollTop - clientHeight;
    atEnd.current = far < NEAR;
    setAway(far > NEAR * 2);
    if (atEnd.current) setMissed(0);
  };

  return (
    <div className="relative flex-1 min-h-0 chat-wallpaper">
      <div ref={view} onScroll={onScroll} role="log" aria-label="សារ" tabIndex={0} className="h-full overflow-y-auto overflow-x-hidden overscroll-contain outline-none">
        <div ref={content} className="min-h-full flex flex-col justify-end max-w-4xl mx-auto py-3">
          {children}
          {byDay(items).map((day) => (
            <section key={day.key}>
              <p className="sticky top-2 z-10 my-2 text-center pointer-events-none">
                <span className="inline-block px-3 py-1 rounded-full bg-[#1b1340]/50 text-white text-sm font-medium">{dayLabel(day.items[0].item.created_at)}</span>
              </p>
              {day.items.map(({ item, index }) => {
                const next = items[index + 1];
                const newHere = item.id === firstUnread;
                return (
                  <React.Fragment key={keyOf(item)}>
                    {newHere && (
                      <p id="first-unread" className="my-2 py-1 bg-white/70 text-center text-sm font-semibold text-blue-700">
                        សារមិនទាន់អាន
                      </p>
                    )}
                    <TelegramMessage
                      {...message}
                      item={item}
                      first={newHere || !together(items[index - 1], item)}
                      last={!together(item, next) || next.id === firstUnread}
                      fresh={!oldIds.has(item.id)}
                      lit={lit === item.id}
                      onJump={jump}
                    />
                  </React.Fragment>
                );
              })}
            </section>
          ))}
        </div>
      </div>
      <button
        type="button"
        aria-label="ទៅសារចុងក្រោយ"
        onClick={() => toEnd("smooth")}
        className={`absolute right-4 bottom-4 z-10 size-12 grid place-items-center rounded-full bg-white text-slate-600 shadow-md cursor-pointer transition outline-none focus-visible:ring-3 focus-visible:ring-blue-400 hover:text-blue-700 ${
          away ? "" : "invisible opacity-0 translate-y-4"
        }`}
      >
        <ArrowDown className="size-6" />
        {missed > 0 && (
          <span className="absolute -top-1.5 min-w-6 h-6 px-1.5 grid place-items-center rounded-full bg-blue-600 text-white text-xs font-bold">{missed}</span>
        )}
      </button>
    </div>
  );
};

export default MessageArea;
