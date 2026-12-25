import { useCallback, useEffect, useRef, useState } from "react";
import { useLiveReload } from "./useLive";

export const PERIODS = [
  { value: 7, label: "៧ ថ្ងៃ" },
  { value: 30, label: "៣០ ថ្ងៃ" },
  { value: 90, label: "៩០ ថ្ងៃ" },
];

const readChoices = (store) => {
  try {
    const saved = JSON.parse(localStorage.getItem(store)) || {};
    return {
      days: PERIODS.some((period) => period.value === saved.days) ? saved.days : 30,
      hidden: Array.isArray(saved.hidden) ? saved.hidden : [],
    };
  } catch {
    return { days: 30, hidden: [] };
  }
};

/**
 * Data and choices of an overview page. The choices (days, hidden sections) stay in this
 * browser under the name `store`. `get(days)` asks the server, and must not change between renders.
 */
export const useOverview = (store, get) => {
  const [{ days, hidden }, setChoices] = useState(() => readChoices(store));
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const request = useRef(0);

  useEffect(() => {
    localStorage.setItem(store, JSON.stringify({ days, hidden }));
  }, [store, days, hidden]);

  const load = useCallback(async () => {
    const id = ++request.current;
    setBusy(true);
    setError(false);
    try {
      const res = await get(days);
      // A slow answer for an older choice must not replace the newest one
      if (id === request.current) setData(res.data.data);
      return true;
    } catch (err) {
      console.error("Error loading overview:", err);
      if (id === request.current) setError(true);
      return false;
    } finally {
      if (id === request.current) setBusy(false);
    }
  }, [get, days]);

  useEffect(() => {
    load();
  }, [load]);
  useLiveReload(load);

  return {
    data,
    error,
    busy,
    load,
    days,
    setDays: (value) => setChoices((prev) => ({ ...prev, days: value })),
    shows: (section) => !hidden.includes(section),
    toggle: (section) =>
      setChoices((prev) => ({
        ...prev,
        hidden: prev.hidden.includes(section) ? prev.hidden.filter((item) => item !== section) : [...prev.hidden, section],
      })),
  };
};
