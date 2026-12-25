import React from "react";
import { Link } from "react-router-dom";
import { MessageSquare } from "lucide-react";
import Logo from "../common/Logo";
import AccountMenu from "./AccountMenu";
import DashboardSearch from "./DashboardSearch";
import LiveClock from "./LiveClock";
import NotificationCenter from "./NotificationCenter";
import { SidebarTrigger } from "@/components/ui/sidebar";

/** Top bar of the employer and admin areas. `live` comes from useLive(). */
const DashboardNavbar = ({ role, user, pages, live, ring, onLogout }) => (
  <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
    <div className="h-16 md:h-18 px-4 md:px-6 flex items-center gap-2 md:gap-4">
      <SidebarTrigger className="hidden md:inline-flex size-10 shrink-0" aria-label="បើក/បិទម៉ឺនុយ" />
      <Link to="/" className="md:hidden mr-auto" aria-label="Orkas ទំព័រដើម">
        <Logo className="h-8" />
      </Link>
      <div className="md:flex-1">
        <DashboardSearch role={role} pages={pages} />
      </div>
      <LiveClock online={live.online} />
      {role === "employer" && (
        <Link
          to="/employer/messages"
          aria-label={`សារ ${live.counts.messages || 0} មិនទាន់អាន`}
          className="relative hidden md:flex size-11 rounded-full items-center justify-center text-slate-600 bg-white border border-slate-200 hover:bg-slate-50"
        >
          <MessageSquare className="w-5 h-5" />
          {live.counts.messages > 0 && (
            <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-rose-500 text-white text-[11px] font-bold flex items-center justify-center ring-2 ring-white">
              {live.counts.messages > 9 ? "9+" : live.counts.messages}
            </span>
          )}
        </Link>
      )}
      <NotificationCenter
        role={role}
        list={live.notifications}
        unread={live.unread}
        ring={ring}
        onRead={live.markRead}
        onReadAll={live.markAllRead}
      />
      <AccountMenu role={role} user={user} onLogout={onLogout} />
    </div>
    {!live.online && (
      <p role="alert" className="py-1.5 text-center text-sm font-medium bg-rose-50 text-rose-700">
        ដាច់ការតភ្ជាប់ កំពុងព្យាយាមម្តងទៀត...
      </p>
    )}
  </header>
);

export default DashboardNavbar;
