import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CheckCheck } from "lucide-react";
import { notifications as notificationsApi } from "../../services/api";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { notificationLink } from "@/lib/notifications";
import { NavBadge, navIconButton } from "./NavParts";

const NotificationMenu = ({ role, onDark = false }) => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [list, setList] = useState([]);

  useEffect(() => {
    let active = true;
    const load = () =>
      notificationsApi
        .getUnread()
        .then((res) => active && setList(res.data?.data || []))
        .catch(() => {});
    load();
    const interval = setInterval(load, 15000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const handleOpenItem = (item) => {
    setList((prev) => prev.filter((other) => other.id !== item.id));
    notificationsApi.markAsRead(item.id).catch(() => {});
    const link = notificationLink(role, item);
    if (link) {
      setOpen(false);
      navigate(link);
    }
  };

  const handleReadAll = () => {
    setList([]);
    notificationsApi.markAllAsRead().catch(() => {});
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={`ការជូនដំណឹង ${list.length}`}
        className={navIconButton(onDark)}
      >
        <Bell className="w-5 h-5" />
        <NavBadge count={list.length} />
      </PopoverTrigger>
      <PopoverContent
        align="end"
        collisionPadding={12}
        className="w-[min(22rem,calc(100vw-1.5rem))] p-0 gap-0 rounded-2xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-4 h-13 border-b border-slate-100">
          <p className="font-bold text-slate-900">ការជូនដំណឹង</p>
          {list.length > 0 && (
            <Button variant="ghost" size="sm" onClick={handleReadAll}>
              <CheckCheck /> អានទាំងអស់
            </Button>
          )}
        </div>
        <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
          {list.length === 0 ? (
            <p className="px-4 py-10 text-center text-sm text-slate-500">គ្មានការជូនដំណឹងថ្មីទេ</p>
          ) : (
            list.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleOpenItem(item)}
                className="block w-full text-left px-4 py-3 hover:bg-slate-50"
              >
                <span className="block text-sm font-semibold text-slate-900">{item.title}</span>
                <span className="block text-sm text-slate-500 line-clamp-2">{item.message}</span>
                <span className="block text-xs text-slate-400 mt-1">
                  {new Date(item.created_at).toLocaleString("km-KH", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>
              </button>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default NotificationMenu;
