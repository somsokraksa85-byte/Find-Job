import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { errorText } from "./useAdminList";

/** "table" or "grid", remembered in this browser under `key` */
export const useView = (key, initial = "table") => {
  const [view, setView] = useState(() => {
    const saved = localStorage.getItem(key);
    return ["table", "grid"].includes(saved) ? saved : initial;
  });
  useEffect(() => {
    localStorage.setItem(key, view);
  }, [key, view]);
  return [view, setView];
};

/**
 * Pages, selected rows and requests for a list that is shown as a table or as cards.
 * `visible` are the items left after searching and filtering, `setItems` changes the full list.
 */
export const useManagedRows = (visible, setItems) => {
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(12);
  const [selected, setSelected] = useState(() => new Set());
  const [busy, setBusy] = useState(() => new Set());

  const pages = Math.max(1, Math.ceil(visible.length / perPage));
  const current = Math.min(page, pages);
  const start = (current - 1) * perPage;
  const rows = visible.slice(start, start + perPage);

  const toggle = (id) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  const togglePage = (checked) =>
    setSelected((prev) => {
      const next = new Set(prev);
      rows.forEach((item) => (checked ? next.add(item.id) : next.delete(item.id)));
      return next;
    });

  /**
   * Sends one request for each item and says how it went. `request` returns the changed
   * fields, or null when the item is gone. Returns true when all worked.
   */
  const run = async (targets, request, success) => {
    const ids = targets.map((item) => item.id);
    setBusy((prev) => new Set([...prev, ...ids]));
    let failed = null;
    let done = 0;
    for (const target of targets) {
      try {
        const patch = await request(target);
        setItems((prev) =>
          patch === null
            ? prev.filter((item) => item.id !== target.id)
            : prev.map((item) => (item.id === target.id ? { ...item, ...patch } : item)),
        );
        done += 1;
      } catch (err) {
        failed = err;
      }
    }
    setBusy((prev) => new Set([...prev].filter((id) => !ids.includes(id))));
    if (done) toast.success(targets.length > 1 ? `${success} (${done})` : success);
    if (failed) toast.error(errorText(failed, "មិនអាចរក្សាទុកការផ្លាស់ប្តូរបានទេ"));
    return !failed;
  };

  return {
    rows,
    // Items that a filter hides are never changed by the buttons for selected items
    chosen: visible.filter((item) => selected.has(item.id)),
    selected,
    toggle,
    togglePage,
    clearSelected: () => setSelected(new Set()),
    busy,
    run,
    setPage,
    paging: { total: visible.length, start, count: rows.length, current, pages, perPage, setPage, setPerPage },
  };
};

/** False with a message when the file is not a picture under 5 MB */
export const checkImage = (file) => {
  if (file.type.startsWith("image/") && file.size <= 5 * 1024 * 1024) return true;
  toast.error("សូមជ្រើសរើសរូបភាពតូចជាង 5MB");
  return false;
};
