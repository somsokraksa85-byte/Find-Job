import React from "react";
import toast from "react-hot-toast";
import ErrorState from "@/components/common/ErrorState";
import ListSkeleton from "@/components/common/ListSkeleton";
import { useAuth } from "@/context/AuthContext";
import { useMessenger } from "@/hooks/useMessenger";
import { messages } from "@/services/api";
import TelegramList from "./TelegramList";
import TelegramWindow from "./TelegramWindow";

/**
 * Chat page of job seekers and employers, made like Telegram: the list and the open chat fill the screen.
 * `basePath` is the page's own address, `height` its height, `emptyText` and `emptyAction` tell people
 * without chats how to start one.
 */
const TelegramMessenger = ({ basePath, height, employer = false, partnerLabel, quickReplies, emptyText, emptyAction }) => {
  const { user } = useAuth();
  const { chats, failed, loadChats, activeId, guess, drafts, draft, setDraft, onSent } = useMessenger(basePath);

  if (failed) return <ErrorState message="មិនអាចទាញយកបញ្ជីការសន្ទនាបានទេ" onRetry={loadChats} />;
  if (!chats)
    return (
      <div className="page-width py-5">
        <ListSkeleton />
      </div>
    );

  const pin = async ({ id, pinned }) => {
    try {
      await messages.pin(id, !pinned);
      loadChats();
    } catch (err) {
      toast.error(err.response?.status === 422 ? "អ្នកអាចខ្ទាស់បានតែ 5 ការសន្ទនា" : "មិនអាចខ្ទាស់បានទេ");
    }
  };

  // Side by side only when this place is wide enough: a tablet with the sidebar open is not
  return (
    <div className={`md:@container max-md:bg-white ${height}`}>
      <div className="md:h-full md:grid md:grid-rows-[minmax(0,1fr)] grid-cols-1 @2xl:grid-cols-[18rem_minmax(0,1fr)] @5xl:grid-cols-[22rem_minmax(0,1fr)] @7xl:grid-cols-[26rem_minmax(0,1fr)]">
        <TelegramList chats={chats} activeId={activeId} drafts={drafts} basePath={basePath} onPin={pin} emptyText={emptyText} emptyAction={emptyAction} />
        {activeId ? (
          <TelegramWindow
            key={activeId}
            me={user.id}
            employer={employer}
            partnerId={activeId}
            guess={guess}
            basePath={basePath}
            partnerLabel={partnerLabel}
            quickReplies={quickReplies}
            draft={draft}
            onDraft={setDraft}
            onSent={onSent}
            onChange={loadChats}
            pinned={Boolean(chats.find((chat) => chat.id === activeId)?.pinned)}
            onPin={pin}
          />
        ) : (
          <div className="hidden @2xl:grid place-items-center chat-wallpaper">
            <p className="px-4 py-1.5 rounded-full bg-[#1b1340]/50 text-white font-medium">ជ្រើសរើសការសន្ទនា ដើម្បីចាប់ផ្តើម</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TelegramMessenger;
