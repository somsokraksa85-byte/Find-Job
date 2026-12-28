import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { applications } from "@/services/api";

const NOTHING = { jobs: new Set(), companies: new Set(), ready: false };

/** Ids of the jobs the signed-in seeker applied for, and of their companies. `ready` once the server answered. */
export const useApplied = () => {
  const { user } = useAuth();
  const [applied, setApplied] = useState(NOTHING);
  useEffect(() => {
    setApplied(NOTHING);
    if (user?.role !== "seeker") return undefined;
    let active = true;
    applications
      .getAll()
      .then((res) => {
        const apps = res.data.data;
        if (active) setApplied({ jobs: new Set(apps.map((app) => app.job_id)), companies: new Set(apps.map((app) => app.job?.company_id)), ready: true });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.id, user?.role]);
  return applied;
};

export const useAppliedJobs = () => useApplied().jobs;
