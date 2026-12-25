import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { savedJobs } from "@/services/api";

/** Which jobs the seeker saved. `can` is false for companies and admins, who cannot save jobs. */
export const useSavedJobs = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [ids, setIds] = useState(() => new Set());
  const isSeeker = user?.role === "seeker";
  // Clicks made before the list arrived: they are newer than the list
  const clicked = useRef(new Map());

  useEffect(() => {
    clicked.current.clear();
    if (!isSeeker) return setIds(new Set());
    let active = true;
    savedJobs
      .getIds()
      .then((res) => {
        if (!active) return;
        const next = new Set(res.data.data);
        clicked.current.forEach((on, id) => (on ? next.add(id) : next.delete(id)));
        setIds(next);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isSeeker, user?.id]);

  const toggle = useCallback(
    async (job) => {
      if (!isSeeker) {
        toast("សូមចូលប្រើ ដើម្បីរក្សាទុកការងារ");
        navigate("/login", { state: { from: window.location.pathname + window.location.search } });
        return;
      }
      const had = ids.has(job.id);
      const mark = (on) => {
        clicked.current.set(job.id, on);
        setIds((prev) => {
          const next = new Set(prev);
          if (on) next.add(job.id);
          else next.delete(job.id);
          return next;
        });
      };
      mark(!had);
      try {
        await (had ? savedJobs.unsave(job.id) : savedJobs.save({ job_id: job.id }));
        toast.success(had ? "បានដកចេញពីការងាររក្សាទុក" : "បានរក្សាទុកការងារ");
      } catch {
        mark(had);
        toast.error("មិនអាចរក្សាទុកបានទេ សូមព្យាយាមម្តងទៀត");
      }
    },
    [ids, isSeeker, navigate],
  );

  return { can: !user || isSeeker, has: (id) => ids.has(id), toggle };
};
