import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { applications } from "@/services/api";

/** Ids of the jobs the signed-in seeker applied for */
export const useAppliedJobs = () => {
  const { user } = useAuth();
  const [ids, setIds] = useState(() => new Set());
  useEffect(() => {
    if (user?.role !== "seeker") return undefined;
    let active = true;
    applications
      .getAll()
      .then((res) => active && setIds(new Set(res.data.data.map((app) => app.job_id))))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.id, user?.role]);
  return ids;
};
