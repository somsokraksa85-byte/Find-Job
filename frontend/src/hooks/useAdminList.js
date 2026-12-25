import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { useLiveReload } from "./useLive";

/** Message from the server: the first field error if there is one */
export const errorText = (err, fallback) =>
  Object.values(err.response?.data?.errors || {}).flat()[0] || err.response?.data?.message || fallback;

/**
 * Loads a list for an admin page and keeps it in step after changes.
 * `fetcher` returns a promise of an array. `list` is null while loading.
 */
export const useAdminList = (fetcher) => {
  const [list, setList] = useState(null);
  const [error, setError] = useState(false);
  // The first fetcher is kept, so pages can pass an inline function
  const [load] = useState(() => fetcher);

  const reload = useCallback(async () => {
    setError(false);
    try {
      setList((await load()) || []);
    } catch (err) {
      console.error("Error loading list:", err);
      setError(true);
    }
  }, [load]);

  useEffect(() => {
    reload();
  }, [reload]);
  useLiveReload(reload);

  /** Runs a request, then changes or removes the row. `change` is null to remove it. */
  const act = async (request, id, change, success) => {
    try {
      await request();
      setList((prev) =>
        change === null
          ? prev.filter((row) => row.id !== id)
          : prev.map((row) => (row.id === id ? { ...row, ...change } : row)),
      );
      if (success) toast.success(success);
      return true;
    } catch (err) {
      toast.error(errorText(err, "មិនអាចរក្សាទុកការផ្លាស់ប្តូរបានទេ"));
      return false;
    }
  };

  return { list, error, reload, act };
};
