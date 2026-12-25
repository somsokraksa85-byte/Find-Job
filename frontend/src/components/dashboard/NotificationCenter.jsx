import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Bell, CheckCheck } from "lucide-react";
import Mascot from "../common/Mascot";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { timeAgo } from "@/lib/date";
import { notificationLink, notificationStyle } from "@/lib/notifications";

/** Bell with the latest notifications. `ring` changes when a new one arrives, to shake the bell. */
const NotificationCenter = ({ role, list, unread, ring, onRead, onReadAll }) => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("all");
  const visible = tab === "all" ? list : list.filter((item) => !item.read_at);

  const handleOpenItem = (item) => {
    if (!item.read_at) onRead(item.id);
    const link = notificationLink(role, item);
    if (link) {
      setOpen(false);
      navigate(link);
    }
  };

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        // The panel shows the same news as the popup
        if (next) toast.dismiss("live-notification");
        setOpen(next);
      }}
    >
      <PopoverTrigger
        aria-label={`ការជូនដំណឹង ${unread} មិនទាន់អាន`}
        className="relative size-11 rounded-full flex items-center justify-center text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 data-[state=open]:bg-blue-100 data-[state=open]:text-blue-700"
      >
        <Bell key={ring} className={`w-5 h-5 ${ring ? "bell-ring" : ""}`} />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-rose-500 text-white text-[11px] font-bold flex items-center justify-center ring-2 ring-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={10}
        collisionPadding={12}
        className="w-[min(25rem,calc(100vw-1.5rem))] p-0 gap-0 rounded-3xl overflow-hidden shadow-2xl"
      >
        <div className="flex items-center justify-between px-5 pt-5">
          <p className="text-lg font-bold text-slate-900">ការជូនដំណឹង</p>
          {unread > 0 && (
            <Button variant="ghost" size="sm" className="text-blue-600" onClick={onReadAll}>
              <CheckCheck /> អានទាំងអស់
            </Button>
          )}
        </div>
        <div className="flex gap-2 px-5 py-3 border-b border-slate-100">
          {[
            ["all", "ទាំងអស់"],
            ["unread", `មិនទាន់អាន (${unread})`],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={tab === value}
              onClick={() => setTab(value)}
              className={`h-8 px-3.5 rounded-full text-sm font-semibold ${
                tab === value ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="max-h-[min(26rem,60dvh)] overflow-y-auto p-2">
          {visible.length === 0 ? (
            <div className="py-8 text-center">
              <Mascot mood="sleepy" className="w-20 h-20 mx-auto" />
              <p className="mt-2 text-sm text-slate-500">គ្មានការជូនដំណឹងទេ</p>
            </div>
          ) : (
            visible.map((item) => {
              const { icon: Icon, className } = notificationStyle(item.type);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleOpenItem(item)}
                  className={`w-full flex items-start gap-3 p-3 rounded-2xl text-left hover:bg-slate-100 ${
                    item.read_at ? "" : "bg-blue-50"
                  }`}
                >
                  <span className={`size-10 rounded-xl flex items-center justify-center shrink-0 ${className}`}>
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="text-sm font-bold text-slate-900 truncate">{item.title}</span>
                      <span className="text-xs text-slate-500 shrink-0">{timeAgo(item.created_at)}</span>
                    </span>
                    <span className="block text-sm text-slate-600 leading-snug line-clamp-2">{item.message}</span>
                  </span>
                  {!item.read_at && <span className="mt-1.5 size-2 rounded-full bg-blue-600 shrink-0" />}
                </button>
              );
            })
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default NotificationCenter;
