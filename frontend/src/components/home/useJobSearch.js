import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { companies, jobs } from "@/services/api";

const KEY = "orkas-recent-searches";
const NOTHING = { jobs: [], companies: [], total: null };

const readRecent = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
};
const writeRecent = (list) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Private windows may not allow it: searching still works
  }
};

export const jobsPath = (filters) => {
  const query = new URLSearchParams(Object.entries(filters).filter(([, value]) => value)).toString();
  return query ? `/jobs?${query}` : "/jobs";
};

/** What is typed, what the server finds for it, and the last searches on this device */
export const useJobSearch = () => {
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [location, setLocation] = useState("");
  const [found, setFound] = useState(NOTHING);
  const [searching, setSearching] = useState(false);
  const [recent, setRecent] = useState(readRecent);
  const term = text.trim();

  useEffect(() => {
    if (!term && !location) {
      setFound(NOTHING);
      setSearching(false);
      return undefined;
    }
    let active = true;
    setSearching(true);
    const timer = setTimeout(async () => {
      const [jobsRes, companiesRes] = await Promise.all([
        jobs.getAll({ search: term || undefined, location: location || undefined, per_page: 5 }).catch(() => null),
        term ? companies.search({ q: term }).catch(() => null) : null,
      ]);
      if (!active) return;
      setFound({
        jobs: jobsRes?.data.data.data || [],
        companies: (companiesRes?.data.data.data || []).slice(0, 3),
        total: jobsRes?.data.data.total ?? null,
      });
      setSearching(false);
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [term, location]);

  const search = (words = term) => {
    if (words) {
      const next = [words, ...recent.filter((item) => item !== words)].slice(0, 5);
      setRecent(next);
      writeRecent(next);
    }
    navigate(jobsPath({ search: words, location }));
  };
  const clearRecent = () => {
    setRecent([]);
    writeRecent([]);
  };

  return { text, setText, term, location, setLocation, found, searching, recent, clearRecent, search, open: navigate };
};
