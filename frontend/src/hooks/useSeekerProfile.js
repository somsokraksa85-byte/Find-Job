import { useCallback, useEffect, useState } from "react";
import { auth } from "../services/api";

const newestFirst = (list = []) =>
  [...list].sort((a, b) => Boolean(b.is_current) - Boolean(a.is_current) || b.start_date.localeCompare(a.start_date));

/** The signed-in seeker with work, school, skills and CVs. `profile` is null while loading. */
export const useSeekerProfile = () => {
  const [profile, setProfile] = useState(null);
  const [failed, setFailed] = useState(false);

  const reload = useCallback(async () => {
    try {
      const { data } = await auth.getProfile();
      setProfile({ ...data, experiences: newestFirst(data.experiences), educations: newestFirst(data.educations) });
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }, []);
  useEffect(() => {
    reload();
  }, [reload]);

  return { profile, failed, reload };
};
