import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "@/context/AuthContext";
import { companies } from "@/services/api";

/** Which companies the seeker follows. `can` is false for companies and admins, who cannot follow. */
export const useFollowedCompanies = () => {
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
    companies
      .getFollowedIds()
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
    async (company) => {
      if (!isSeeker) {
        toast("សូមចូលប្រើ ដើម្បីតាមដានក្រុមហ៊ុន");
        navigate("/login", { state: { from: window.location.pathname + window.location.search } });
        return;
      }
      const had = ids.has(company.id);
      const mark = (on) => {
        clicked.current.set(company.id, on);
        setIds((prev) => {
          const next = new Set(prev);
          if (on) next.add(company.id);
          else next.delete(company.id);
          return next;
        });
      };
      mark(!had);
      try {
        await (had ? companies.unfollow(company.id) : companies.follow(company.id));
        toast.success(had ? "បានឈប់តាមដាន" : `កំពុងតាមដាន ${company.name}`);
      } catch {
        mark(had);
        toast.error("មិនអាចតាមដានបានទេ សូមព្យាយាមម្តងទៀត");
      }
    },
    [ids, isSeeker, navigate],
  );

  return { can: !user || isSeeker, isSeeker, has: (id) => ids.has(id), toggle };
};
