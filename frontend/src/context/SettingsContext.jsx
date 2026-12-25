import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { settings as settingsApi } from "../services/api";

// Used until the real settings arrive
const DEFAULTS = {
  site_name: "Orkas",
  site_description: "",
  contact_email: "",
  contact_phone: "",
  address: "",
  announcement_enabled: false,
  jobs_per_page: 12,
  enable_registration: true,
  allow_employer_registration: true,
  allow_reviews: true,
  maintenance_mode: false,
};

const SettingsContext = createContext({ ...DEFAULTS, loaded: false, reload: () => {} });

/** Website settings an admin can change under /admin/settings */
export const useSettings = () => useContext(SettingsContext);

export const SettingsProvider = ({ children }) => {
  const [values, setValues] = useState({ ...DEFAULTS, loaded: false });

  const reload = useCallback(async () => {
    try {
      const res = await settingsApi.getPublic();
      setValues({ ...DEFAULTS, ...res.data?.data, loaded: true });
    } catch {
      setValues((prev) => ({ ...prev, loaded: true }));
    }
  }, []);

  useEffect(() => {
    reload();
    // Open pages notice maintenance mode within a minute
    const interval = setInterval(reload, 60000);
    return () => clearInterval(interval);
  }, [reload]);

  useEffect(() => {
    document.title = `${values.site_name} | ស្វែងរកការងារ`;
  }, [values.site_name]);

  return <SettingsContext.Provider value={{ ...values, reload }}>{children}</SettingsContext.Provider>;
};
