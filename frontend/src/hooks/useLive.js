import { useCallback, useEffect, useRef, useState } from "react";
import { notifications as notificationsApi } from "../services/api";

const EVERY = 4000;
const EMPTY = { unread: 0, notifications: [], counts: {} };

/**
 * Live data for the dashboard: asks the server every 4 seconds while the page is visible.
 * `onNew` gets the notifications that arrived since the last answer.
 * Pages can listen for the "live-update" event (see useLiveReload) to refresh themselves.
 */
export const useLive = (onNew) => {
  const [data, setData] = useState(EMPTY);
  const [online, setOnline] = useState(true);
  const newestId = useRef(null);
  const lastCounts = useRef("");
  const failures = useRef(0);
  const busy = useRef(false);
  const onNewRef = useRef(onNew);

  useEffect(() => {
    onNewRef.current = onNew;
  });

  const refresh = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      const next = (await notificationsApi.getLive()).data.data;
      failures.current = 0;
      setOnline(true);
      setData(next);

      const first = newestId.current === null;
      const fresh = next.notifications.filter((item) => item.id > (newestId.current ?? 0) && !item.read_at);
      newestId.current = Math.max(newestId.current ?? 0, ...next.notifications.map((item) => item.id));
      const counts = JSON.stringify(next.counts);
      if (!first) {
        if (fresh.length) onNewRef.current?.(fresh);
        if (fresh.length || counts !== lastCounts.current) window.dispatchEvent(new Event("live-update"));
      }
      lastCounts.current = counts;
    } catch {
      // One lost request is normal, two in a row means we are offline
      failures.current += 1;
      if (failures.current >= 2) setOnline(false);
    } finally {
      busy.current = false;
    }
  }, []);

  useEffect(() => {
    refresh();
    const tick = () => !document.hidden && refresh();
    const interval = setInterval(tick, EVERY);
    document.addEventListener("visibilitychange", tick);
    window.addEventListener("online", tick);
    window.addEventListener("messages-read", tick);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
      window.removeEventListener("online", tick);
      window.removeEventListener("messages-read", tick);
    };
  }, [refresh]);

  const markRead = (id) => {
    setData((prev) => ({
      ...prev,
      unread: Math.max(0, prev.unread - 1),
      notifications: prev.notifications.map((item) =>
        item.id === id ? { ...item, read_at: new Date().toISOString() } : item,
      ),
    }));
    notificationsApi.markAsRead(id).catch(() => {});
  };

  const markAllRead = () => {
    setData((prev) => ({
      ...prev,
      unread: 0,
      notifications: prev.notifications.map((item) => ({ ...item, read_at: item.read_at || new Date().toISOString() })),
    }));
    notificationsApi.markAllAsRead().catch(() => {});
  };

  return { ...data, online, refresh, markRead, markAllRead };
};

/** Calls `reload` when something new happened on the server */
export const useLiveReload = (reload) => {
  useEffect(() => {
    window.addEventListener("live-update", reload);
    return () => window.removeEventListener("live-update", reload);
  }, [reload]);
};
