import { useCallback, useEffect, useRef, useState } from "react";
import { messages } from "../services/api";

const EVERY = 3000;
const TYPING_EVERY = 3000;
const itemsKey = (items) => JSON.stringify(items);
// "Last seen" moves all the time while somebody is online: only what people can see counts
const partnerKey = (partner) => `${partner?.typing}|${partner?.online || partner?.last_seen_at}`;

/**
 * One conversation, refreshed every 3 seconds while the page is visible.
 * A sent message shows at once (`pending`) and is replaced when the server answers.
 * `onChange` runs when there is something new, so the chat list can refresh too.
 */
export const useThread = (partnerId, onChange) => {
  const [thread, setThread] = useState(null);
  const [pending, setPending] = useState([]);
  const [failed, setFailed] = useState(false);
  const shown = useRef({});
  const loaded = useRef(false);
  const typed = useRef(0);
  // A sent message keeps its first key, so it does not jump when the server answers
  const keys = useRef(new Map());
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  const load = useCallback(async () => {
    try {
      const { data: items, partner, application } = (await messages.getConversation(partnerId)).data;
      setFailed(false);
      const next = { items: itemsKey(items), rest: `${application?.id}${application?.status}${partnerKey(partner)}` };
      const newItems = next.items !== shown.current.items;
      if (loaded.current && !newItems && next.rest === shown.current.rest) return;
      shown.current = next;
      const first = !loaded.current;
      loaded.current = true;
      setThread((prev) => ({
        items,
        partner,
        application,
        // What was there when the chat opened: only later messages move in
        oldIds: first ? new Set(items.map((item) => item.id)) : prev.oldIds,
        firstUnread: first
          ? items.find((item) => item.sender_id === partnerId && !item.read_at)?.id
          : prev.firstUnread,
      }));
      if (!newItems) return;
      window.dispatchEvent(new Event("messages-read"));
      onChangeRef.current?.();
    } catch (err) {
      console.error("Error fetching conversation:", err);
      if (!loaded.current) setFailed(true);
    }
  }, [partnerId]);

  useEffect(() => {
    load();
    const tick = () => !document.hidden && load();
    const interval = setInterval(tick, EVERY);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [load]);

  const replace = (item) => {
    shown.current = {};
    setThread((prev) => ({ ...prev, items: prev.items.map((old) => (old.id === item.id ? item : old)) }));
  };

  /** `attachment` comes from prepareFile, `replyTo` is a message. Throws when the message was not sent. */
  const send = async ({ text = "", attachment, replyTo }) => {
    typed.current = 0;
    const key = `new-${Date.now()}-${Math.random()}`;
    setPending((prev) => [...prev, { id: key, message: text, file: attachment?.preview, reply_to: replyTo, created_at: new Date().toISOString(), pending: true }]);
    try {
      const sent = (await messages.send({ receiver_id: partnerId, message: text, reply_to_id: replyTo?.id, file: attachment?.file })).data.data;
      keys.current.set(sent.id, key);
      setThread((prev) =>
        prev.items.some((item) => item.id === sent.id) ? prev : { ...prev, items: [...prev.items, sent] },
      );
      onChangeRef.current?.();
    } finally {
      setPending((prev) => prev.filter((item) => item.id !== key));
    }
  };

  const remove = async (id) => {
    await messages.delete(id);
    setThread((prev) => ({ ...prev, items: prev.items.filter((item) => item.id !== id) }));
    onChangeRef.current?.();
  };

  const edit = async (id, text) => {
    replace((await messages.edit(id, text)).data.data);
    onChangeRef.current?.();
  };

  const react = async (id, emoji) => replace((await messages.react(id, emoji)).data.data);

  /** Call on every key: tells the partner now and then */
  const typing = () => {
    if (Date.now() - typed.current < TYPING_EVERY) return;
    typed.current = Date.now();
    messages.typing(partnerId).catch(() => {});
  };

  return { thread, pending, failed, load, send, remove, edit, react, typing, keyOf: (item) => keys.current.get(item.id) || item.id };
};
