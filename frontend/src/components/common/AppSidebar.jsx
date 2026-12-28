import React from "react";
import { Link } from "react-router-dom";
import { ChevronsUpDown, Plus } from "lucide-react";
import { motion, MotionConfig } from "motion/react";
import Logo from "./Logo";
import Mascot from "./Mascot";
import { AccountMenuItems, UserAvatar } from "../dashboard/AccountMenu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";

// Each page has its own color. The key is the last part of its address.
const TILES = {
  admin: "bg-violet-100 text-violet-700",
  employer: "bg-violet-100 text-violet-700",
  jobs: "bg-sky-100 text-sky-700",
  companies: "bg-emerald-100 text-emerald-700",
  company: "bg-emerald-100 text-emerald-700",
  users: "bg-pink-100 text-pink-700",
  applications: "bg-pink-100 text-pink-700",
  messages: "bg-teal-100 text-teal-700",
  reports: "bg-orange-100 text-orange-700",
  reviews: "bg-amber-100 text-amber-700",
  articles: "bg-yellow-100 text-yellow-800",
  catalog: "bg-fuchsia-100 text-fuchsia-700",
  settings: "bg-slate-200 text-slate-700",
};

// The mascot talks about the first thing that is waiting
const MascotCard = ({ items, role }) => {
  const waiting = items.find((item) => item.badge > 0);
  const content = (
    <>
      <Mascot className="w-16 h-16 shrink-0" />
      <span className="text-sm leading-snug font-semibold">
        {waiting ? (
          <>
            {waiting.label} <b>{waiting.badge}</b> កំពុងរង់ចាំអ្នក!
          </>
        ) : (
          "រួចរាល់អស់ហើយ! ថ្ងៃនេះអ្នកពូកែណាស់"
        )}
      </span>
    </>
  );
  // Hidden on short screens, where the menu needs the room (admins have a longer menu)
  const className = `${role === "admin" ? "[@media(max-height:900px)]:hidden" : "[@media(max-height:740px)]:hidden"} mascot-card mx-3 mb-1 p-3 flex items-center gap-3 rounded-3xl bg-[#ffe08a] text-[#1b1340] group-data-[collapsible=icon]:hidden`;

  return waiting ? (
    <Link to={waiting.to} className={`${className} hover:bg-[#ffd866] transition-colors`}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
};

/** groups: [{ label, items: [{ to, label, icon, badge }] }] */
// On short screens the list scrolls, so the open page may be below the fold
const keepInView = (element) => element?.scrollIntoView({ block: "nearest" });

const AppSidebar = ({ role, user, groups, isActive, onLogout }) => (
  <MotionConfig reducedMotion="user">
  <Sidebar
    collapsible="icon"
    className="z-40 border-blue-100 shadow-[8px_0_30px_-20px_rgba(74,54,159,0.35)]"
  >
    <SidebarHeader className="h-20 items-center justify-center px-3 group-data-[collapsible=icon]:h-20 group-data-[collapsible=icon]:px-0">
      <Link to="/" aria-label="Orkas ទំព័រដើម">
        <Logo className="h-11 group-data-[collapsible=icon]:hidden" />
        <Logo symbolOnly className="h-9 hidden group-data-[collapsible=icon]:block" />
      </Link>
    </SidebarHeader>

    <SidebarContent className="[mask-image:linear-gradient(to_bottom,#000_calc(100%-1.5rem),transparent)] pb-4 px-1 gap-1 group-data-[collapsible=icon]:px-0">
      {role === "employer" && (
        <SidebarMenu className="px-2 pt-2">
          <SidebarMenuItem className="group-data-[collapsible=icon]:w-8 group-data-[collapsible=icon]:mx-auto">
            <SidebarMenuButton
              asChild
              tooltip="ប្រកាសការងារថ្មី"
              className="h-12 rounded-2xl justify-center bg-[#ffc629] text-[#1b1340] text-[length:var(--sidebar-text,15px)] font-bold hover:bg-[#ffd45c] hover:text-[#1b1340] active:bg-[#ffd45c] active:text-[#1b1340]"
            >
              <Link to="/employer/post-job">
                <Plus />
                <span className="group-data-[collapsible=icon]:hidden">ប្រកាសការងារថ្មី</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      )}

      {groups.map((group) => (
        <SidebarGroup key={group.label} className="py-1">
          <SidebarGroupLabel className="px-3 text-[length:var(--sidebar-label,13px)] text-slate-500 pointer-events-none">{group.label}</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1">
              {group.items.map(({ to, label, icon: Icon, badge, ...item }) => {
                const active = isActive({ to, ...item });
                return (
                  <SidebarMenuItem key={to} className="group-data-[collapsible=icon]:w-8 group-data-[collapsible=icon]:mx-auto">
                    {active && (
                      <motion.span
                        ref={keepInView}
                        layoutId="sidebar-active"
                        transition={{ type: "spring", stiffness: 380, damping: 26 }}
                        className="absolute inset-0 scroll-mb-8 rounded-2xl group-data-[collapsible=icon]:rounded-xl bg-blue-600 shadow-[0_6px_16px_-6px_rgba(74,54,159,0.7)]"
                      />
                    )}
                    <SidebarMenuButton
                      asChild
                      tooltip={badge ? `${label} (${badge})` : label}
                      className={`relative h-11 px-2 gap-3 rounded-2xl text-[length:var(--sidebar-text,15px)] font-semibold group-data-[collapsible=icon]:p-0! ${
                        active ? "text-white hover:bg-transparent hover:text-white active:bg-transparent active:text-white" : ""
                      }`}
                    >
                      <Link to={to} aria-current={active ? "page" : undefined}>
                        <span
                          className={`size-8 rounded-xl flex items-center justify-center shrink-0 transition-transform duration-200 group-hover/menu-item:scale-110 group-hover/menu-item:-rotate-6 ${
                            active ? "bg-[#ffc629] text-[#1b1340]" : TILES[to.split("/").pop()]
                          }`}
                        >
                          <Icon className="size-[18px]!" />
                        </span>
                        <span className="flex-1">{label}</span>
                        {badge > 0 && (
                          <span className="min-w-6 h-6 px-1.5 rounded-full bg-rose-500 text-white text-xs font-bold flex items-center justify-center group-data-[collapsible=icon]:hidden">
                            {badge > 99 ? "99+" : badge}
                          </span>
                        )}
                      </Link>
                    </SidebarMenuButton>
                    {badge > 0 && (
                      <span className="hidden group-data-[collapsible=icon]:block absolute top-0.5 right-0.5 w-3 h-3 rounded-full bg-rose-500 ring-2 ring-white pointer-events-none" />
                    )}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      ))}
    </SidebarContent>

    <MascotCard role={role} items={groups.flatMap((group) => group.items)} />

    <SidebarFooter className="p-3 group-data-[collapsible=icon]:p-2">
      <SidebarMenu>
        <SidebarMenuItem className="group-data-[collapsible=icon]:w-8 group-data-[collapsible=icon]:mx-auto">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                size="lg"
                aria-label="ម៉ឺនុយគណនី"
                className="h-14 px-2.5 rounded-2xl bg-blue-50 hover:bg-blue-100 data-[state=open]:bg-blue-100"
              >
                <UserAvatar user={user} className="size-9 group-data-[collapsible=icon]:size-8" />
                <span className="flex-1 min-w-0 text-left leading-tight">
                  <span className="block font-semibold truncate">{user?.name}</span>
                  <span className="block text-xs text-slate-500 truncate">{user?.email}</span>
                </span>
                <ChevronsUpDown className="ml-auto" />
              </SidebarMenuButton>
            </DropdownMenuTrigger>
            <DropdownMenuContent side="top" align="start" sideOffset={8} className="w-60 p-2 rounded-2xl">
              <AccountMenuItems role={role} onLogout={onLogout} />
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarFooter>
    <SidebarRail />
  </Sidebar>
  </MotionConfig>
);

export default AppSidebar;
