import React from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Globe, LogOut, Settings } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const ROLE_NAMES = { admin: "អ្នកគ្រប់គ្រង", employer: "និយោជក", seeker: "អ្នកស្វែងរកការងារ" };

/** Own photo first, then the company logo (employers), then the first letter of the name */
export const UserAvatar = ({ user, className = "" }) => (
  <Avatar className={className}>
    <AvatarImage
      src={user?.avatar || user?.company?.logo_url || undefined}
      alt=""
      className={user?.avatar ? "" : "bg-white object-contain"}
    />
    <AvatarFallback className="bg-[#ffc629] text-[#1b1340] font-bold">
      {user?.name?.charAt(0) || "U"}
    </AvatarFallback>
  </Avatar>
);

const dashboardLinks = (role) => [
  { name: "ការកំណត់", path: `/${role}/settings`, icon: Settings },
  { name: "មើលគេហទំព័រ", path: "/", icon: Globe },
];

/** Links and sign out: the same list in the sidebar and in the navbar. The website gives its own links. */
export const AccountMenuItems = ({ role, links = dashboardLinks(role), onLogout }) => (
  <>
    {links.map(({ name, path, icon: Icon }) => (
      <DropdownMenuItem key={path} asChild className="px-3 py-2.5 gap-3 font-semibold cursor-pointer">
        <Link to={path}>
          <Icon /> {name}
        </Link>
      </DropdownMenuItem>
    ))}
    <DropdownMenuSeparator />
    <DropdownMenuItem
      variant="destructive"
      onSelect={onLogout}
      className="px-3 py-2.5 gap-3 font-semibold cursor-pointer"
    >
      <LogOut /> ចាកចេញ
    </DropdownMenuItem>
  </>
);

/**
 * Account card at the right end of the navbar. Smaller screens show only the picture.
 * On the website: `links` are its own menu, and `onDark` is for the see-through bar.
 */
const AccountMenu = ({ role, user, links, onDark, className = "", onLogout }) => (
  // The website keeps its scroll bar while the menu is open, so the page does not jump
  <DropdownMenu modal={!links}>
    <DropdownMenuTrigger
      aria-label="គណនីរបស់ខ្ញុំ"
      className={`group h-11 shrink-0 flex items-center gap-2.5 rounded-full xl:pl-1.5 xl:pr-3 xl:border outline-none focus-visible:ring-2 transition-colors cursor-pointer ${
        onDark
          ? "text-white xl:border-white/25 xl:bg-white/10 xl:hover:bg-white/20 focus-visible:ring-[#ffc629]"
          : "text-slate-900 xl:border-slate-200 xl:bg-white xl:hover:bg-slate-50 focus-visible:ring-blue-600"
      } ${className}`}
    >
      <UserAvatar user={user} className="size-10 xl:size-8" />
      <span className="hidden xl:block max-w-36 text-left leading-tight">
        <span className="block text-[13px] font-semibold truncate">{user?.name}</span>
        <span className={`block text-[11px] truncate ${onDark ? "text-white/75" : "text-slate-500"}`}>{ROLE_NAMES[role]}</span>
      </span>
      <ChevronDown className={`hidden xl:block size-4 transition-transform group-data-[state=open]:rotate-180 ${onDark ? "text-white/75" : "text-slate-500"}`} />
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" sideOffset={10} className="w-64 p-2 rounded-2xl">
      <div className="flex items-center gap-3 p-2.5 mb-1 rounded-xl bg-blue-50">
        <UserAvatar user={user} className="size-10" />
        <span className="min-w-0 leading-tight">
          <span className="block text-sm font-semibold text-slate-900 truncate">{user?.name}</span>
          <span className="block text-xs text-slate-500 truncate">{user?.email}</span>
        </span>
      </div>
      <AccountMenuItems role={role} links={links} onLogout={onLogout} />
    </DropdownMenuContent>
  </DropdownMenu>
);

export default AccountMenu;
