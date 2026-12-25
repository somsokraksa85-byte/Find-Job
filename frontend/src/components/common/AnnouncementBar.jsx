import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Megaphone, X } from "lucide-react";
import { useSettings } from "../../context/SettingsContext";

const KEY = "announcement-closed";

/** The admin's message. Someone who closes it sees it again only when the text changes. */
export const useAnnouncement = () => {
  const { announcement_enabled: on, announcement_text: text, announcement_link: link } = useSettings();
  const [closed, setClosed] = useState(() => localStorage.getItem(KEY));
  const close = () => {
    localStorage.setItem(KEY, text);
    setClosed(text);
  };
  return { shown: Boolean(on && text && closed !== text), text, link, close };
};

export const AnnouncementText = ({ text, link }) => {
  const content = (
    <>
      <Megaphone className="size-4 shrink-0" />
      <span className="line-clamp-2 md:line-clamp-1">{text}</span>
      {link && <ArrowRight className="size-4 shrink-0" />}
    </>
  );
  const style = "flex items-center justify-center gap-2 min-w-0 text-sm font-semibold leading-snug";
  if (!link) return <p className={style}>{content}</p>;
  return link.startsWith("/") ? (
    <Link to={link} className={`${style} hover:underline`}>
      {content}
    </Link>
  ) : (
    <a href={link} target="_blank" rel="noreferrer" className={`${style} hover:underline`}>
      {content}
    </a>
  );
};

/** Yellow line above the menu. Its height is --bar, set by MainLayout. */
const AnnouncementBar = ({ text, link, close }) => (
  <div
    role="region"
    aria-label="សេចក្តីប្រកាស"
    className="fixed top-0 inset-x-0 z-50 h-(--bar) px-12 flex items-center justify-center bg-[#ffc629] text-[#1b1340]"
  >
    <AnnouncementText text={text} link={link} />
    <button
      type="button"
      onClick={close}
      aria-label="បិទសេចក្តីប្រកាស"
      className="absolute right-2 size-9 rounded-full flex items-center justify-center hover:bg-black/10 cursor-pointer"
    >
      <X className="size-4" />
    </button>
  </div>
);

export default AnnouncementBar;
