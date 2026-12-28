import React, { useState } from "react";
import toast from "react-hot-toast";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Briefcase,
  Building2,
  FileText,
  Flag,
  Globe,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Mail,
  MessageSquare,
  PlusCircle,
  Settings,
  Star,
  Tags,
  Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useSignOut } from "@/hooks/useSignOut";
import { useLive } from "../hooks/useLive";
import AppSidebar from "../components/common/AppSidebar";
import AppTabBar from "../components/common/AppTabBar";
import DashboardNavbar from "../components/dashboard/DashboardNavbar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { notificationLink, notificationStyle } from "@/lib/notifications";

// `tab: true` items are the phone tabs, the others go in the "more" drawer.
// `count` names the number shown beside the item.
const NAV = {
  admin: [
    {
      label: "គ្រប់គ្រង",
      items: [
        { to: "/admin", label: "ទិដ្ឋភាពទូទៅ", icon: LayoutDashboard, end: true, tab: true },
        { to: "/admin/jobs", label: "ការងារ", icon: Briefcase, tab: true },
        { to: "/admin/applications", label: "ពាក្យសុំ", icon: FileText },
        { to: "/admin/companies", label: "ក្រុមហ៊ុន", icon: Building2, tab: true, count: "companies" },
        { to: "/admin/users", label: "អ្នកប្រើ", icon: Users, tab: true },
      ],
    },
    {
      label: "សារ និងមតិ",
      items: [
        { to: "/admin/messages", label: "សារទំនាក់ទំនង", icon: Mail, count: "contacts" },
        { to: "/admin/reports", label: "របាយការណ៍", icon: Flag, count: "reports" },
        { to: "/admin/reviews", label: "ការវាយតម្លៃ", icon: Star },
      ],
    },
    {
      label: "ប្រព័ន្ធ",
      items: [
        { to: "/admin/articles", label: "គន្លឹះការងារ", icon: Lightbulb },
        { to: "/admin/catalog", label: "ប្រភេទ និងជំនាញ", icon: Tags },
        { to: "/admin/settings", label: "ការកំណត់", icon: Settings },
      ],
    },
  ],
  employer: [
    {
      label: "ជ្រើសរើសបុគ្គលិក",
      items: [
        { to: "/employer", label: "ទិដ្ឋភាពទូទៅ", icon: LayoutDashboard, end: true, tab: true },
        { to: "/employer/jobs", label: "ការងារ", icon: Briefcase, tab: true },
        { to: "/employer/applications", label: "បេក្ខជន", icon: Users, tab: true, count: "applications" },
        { to: "/employer/messages", label: "សារ", icon: MessageSquare, tab: true, count: "messages" },
        // On computers this is the yellow button at the top of the sidebar
        { to: "/employer/post-job", label: "ប្រកាសការងារថ្មី", icon: PlusCircle, phoneOnly: true },
      ],
    },
    {
      label: "ក្រុមហ៊ុនរបស់ខ្ញុំ",
      items: [
        { to: "/employer/company", label: "ព័ត៌មានក្រុមហ៊ុន", icon: Building2 },
        { to: "/employer/reviews", label: "ការវាយតម្លៃ", icon: Star },
        { to: "/employer/settings", label: "ការកំណត់", icon: Settings },
      ],
    },
  ],
};

const AdminLayout = ({ role = "admin" }) => {
  const { user } = useAuth();
  const handleLogout = useSignOut();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [ring, setRing] = useState(0);

  // New notifications pop up on their own, no refresh needed
  const live = useLive((fresh) => {
    setRing((prev) => prev + 1);
    const item = fresh[0];
    const link = notificationLink(role, item);
    // The open chat already shows its own new messages
    if (item.type === "message" && pathname === link) return;
    const { icon: Icon, className } = notificationStyle(item.type);

    toast.custom(
      (popup) => (
        <button
          type="button"
          onClick={() => {
            toast.dismiss(popup.id);
            live.markRead(item.id);
            if (link) navigate(link);
          }}
          className={`w-[min(23rem,calc(100vw-2rem))] flex items-start gap-3 p-4 rounded-2xl bg-white border border-blue-100 shadow-2xl text-left ${
            popup.visible ? "animate-in fade-in slide-in-from-top-4" : "opacity-0 pointer-events-none transition-opacity duration-150"
          }`}
        >
          <span className={`size-11 rounded-xl flex items-center justify-center shrink-0 ${className}`}>
            <Icon className="w-5 h-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-bold text-slate-900">{item.title}</span>
            <span className="block text-sm text-slate-600 leading-snug line-clamp-2">{item.message}</span>
            {fresh.length > 1 && (
              <span className="block text-xs font-semibold text-blue-600 mt-1">និង {fresh.length - 1} ទៀត</span>
            )}
          </span>
        </button>
      ),
      { id: "live-notification", duration: 6000, position: "top-right" },
    );
  });
  const { counts } = live;
  const groups = (NAV[role] || []).map((group) => ({
    ...group,
    items: group.items.map((item) => ({ ...item, badge: counts[item.count] || 0 })),
  }));
  const items = groups.flatMap((group) => group.items);
  const isActive = (item) => (item.end ? pathname === item.to : pathname.startsWith(item.to));

  return (
    <TooltipProvider>
      {/* The sidebar saves open/closed in a cookie: start the way it was left */}
      <SidebarProvider
        defaultOpen={!document.cookie.includes("sidebar_state=false")}
        style={{ "--sidebar-width": "18rem", "--sidebar-width-icon": "4rem" }}
      >
        <AppSidebar
          role={role}
          user={user}
          groups={groups.map((group) => ({
            ...group,
            items: group.items.filter((item) => !item.phoneOnly),
          }))}
          isActive={isActive}
          onLogout={handleLogout}
        />

        <SidebarInset data-dashboard className="min-w-0 bg-[#f8fafc]">
          <DashboardNavbar
            role={role}
            user={user}
            pages={items}
            live={live}
            ring={ring}
            onLogout={handleLogout}
          />

          {/* The chat fills the whole place */}
          <div className={pathname === "/employer/messages" ? "w-full max-md:pb-16" : "w-full max-w-7xl mx-auto p-4 md:p-8 pb-24 md:pb-8"}>
            <Outlet />
          </div>
        </SidebarInset>

        <AppTabBar
          tabs={items.filter((item) => item.tab)}
          more={[
            ...items.filter((item) => !item.tab),
            { to: "/", label: "មើលគេហទំព័រ", icon: Globe, end: true },
          ]}
          footer={
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-4 px-3 py-4 mt-2 border-t border-slate-100 font-semibold text-rose-600"
            >
              <LogOut className="w-5 h-5" />
              ចាកចេញ
            </button>
          }
        />
      </SidebarProvider>
    </TooltipProvider>
  );
};

export default AdminLayout;
