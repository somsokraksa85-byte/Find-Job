import { useEffect, useState } from "react";
import { messages } from "../services/api";

/** Number of unread chat messages, refreshed every 15 seconds. */
export const useUnreadMessages = (enabled) => {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!enabled) return undefined;
    let active = true;
    const load = () =>
      messages
        .getUnreadCount()
        .then((res) => active && setCount(res.data?.data?.count || 0))
        .catch(() => {});
    load();
    const interval = setInterval(load, 15000);
    window.addEventListener("messages-read", load);
    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener("messages-read", load);
    };
  }, [enabled]);

  return enabled ? count : 0;
};
