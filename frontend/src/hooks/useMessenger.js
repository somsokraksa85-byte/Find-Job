import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { useLiveReload } from "@/hooks/useLive";
import { messages } from "@/services/api";

const EVERY = 10000;

/** The chat list and the open chat of a message page. `basePath` is the page's own address. */
export const useMessenger = (basePath) => {
  const navigate = useNavigate();
  const { state } = useLocation();
  const [params] = useSearchParams();
  // The open chat lives in the URL, so the phone's back button returns to the list
  const activeId = Number(params.get("to")) || null;
  const [chats, setChats] = useState(null);
  const [failed, setFailed] = useState(false);
  const [drafts, setDrafts] = useState({});

  const loadChats = useCallback(async () => {
    try {
      setChats((await messages.getChatUsers()).data.data);
      setFailed(false);
    } catch (err) {
      console.error("Error fetching chats:", err);
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    loadChats();
    const interval = setInterval(() => !document.hidden && loadChats(), EVERY);
    return () => clearInterval(interval);
  }, [loadChats]);
  useLiveReload(loadChats);

  const intro = state?.jobTitle
    ? `ជម្រាបសួរ ខ្ញុំចាប់អារម្មណ៍លើការងារ "${state.jobTitle}"។ តើខ្ញុំអាចសួរព័ត៌មានបន្ថែមបានទេ?`
    : "";

  return {
    chats,
    failed: failed && !chats,
    loadChats,
    activeId,
    drafts,
    // A first message has no chat yet: use what the page before told us
    guess: chats?.find((chat) => chat.id === activeId) || (state?.name ? { name: state.name, avatar: state.logo } : null),
    draft: drafts[activeId] ?? intro,
    setDraft: (next) =>
      setDrafts((prev) => ({ ...prev, [activeId]: typeof next === "function" ? next(prev[activeId]) : next })),
    // Drop the job details, so a refresh does not write the intro message again
    onSent: () => state && navigate(`${basePath}?to=${activeId}`, { replace: true }),
  };
};
