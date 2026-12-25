import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { Ban, Briefcase, BriefcaseBusiness, Clock, Eye, ImageUp, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";

// Small pieces shared by the table and the cards. `actions` comes from CompaniesManager.

/** Made by an admin for a client who has no account */
export const byAdmin = (company) => Boolean(company.is_admin_created || company.user?.role === "admin");

export const Owner = ({ company }) => (
  <span
    className={`inline-block max-w-full truncate align-bottom h-6 leading-6 px-2.5 rounded-full text-xs font-semibold ${
      byAdmin(company) ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-700"
    }`}
  >
    {byAdmin(company) ? "បង្កើតដោយ Admin" : company.user?.name || "និយោជក"}
  </span>
);

export const JobsLink = ({ company, children }) => (
  <Link
    to={`/admin/jobs?q=${encodeURIComponent(company.name)}`}
    className="text-sm font-semibold text-blue-600 hover:underline whitespace-nowrap"
  >
    {company.jobs_count || 0} {children}
  </Link>
);

/** On: the company is approved and visitors can see it and its jobs. Off: both are hidden.
    It also stays hidden while the account of the owner is off. */
export const CompanySwitch = ({ company, actions }) => {
  const shown = company.status === "approved";
  const ownerOff = shown && company.user && company.user.status !== "active";
  return (
    <label className="inline-flex items-center gap-2 cursor-pointer">
      <Switch
        checked={shown}
        disabled={actions.busy.has(company.id)}
        onCheckedChange={(next) => actions.setStatus([company], next ? "approved" : "suspended")}
        aria-label={`${shown ? "លាក់" : "បង្ហាញ"} ${company.name}`}
        className="data-checked:bg-emerald-600"
      />
      <span className={`text-sm font-semibold whitespace-nowrap ${ownerOff ? "text-amber-700" : shown ? "text-emerald-700" : "text-slate-500"}`}>
        {ownerOff ? "គណនីម្ចាស់បានបិទ" : shown ? "បង្ហាញ" : "លាក់"}
      </span>
    </label>
  );
};

export const CompanyMenu = ({ company, actions }) => {
  const file = useRef(null);
  const item = "px-3 py-2.5 gap-3 cursor-pointer";
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-lg" aria-label={`ជម្រើសសម្រាប់ ${company.name}`}>
            <MoreVertical />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60 p-2 rounded-2xl">
          <DropdownMenuItem className={item} onSelect={() => actions.edit(company)}>
            <Pencil /> កែប្រែ
          </DropdownMenuItem>
          {company.status === "approved" && (
            <DropdownMenuItem asChild className={item}>
              <Link to={`/companies/${company.id}`}>
                <Eye /> មើលលើគេហទំព័រ
              </Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem asChild className={item}>
            <Link to={`/admin/jobs?q=${encodeURIComponent(company.name)}`}>
              <Briefcase /> មើលការងារ
            </Link>
          </DropdownMenuItem>
          {/* Admins may only post jobs for the companies they made themselves */}
          {byAdmin(company) && (
            <DropdownMenuItem asChild className={item}>
              <Link to="/admin/jobs" state={{ selectedCompanyId: company.id }}>
                <BriefcaseBusiness /> បង្កើតការងារ
              </Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem className={item} onSelect={() => file.current?.click()}>
            <ImageUp /> ប្តូរឡូហ្គោ
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {company.status !== "pending" && (
            <DropdownMenuItem className={item} onSelect={() => actions.setStatus([company], "pending")}>
              <Clock /> ដាក់ឱ្យរង់ចាំអនុម័ត
            </DropdownMenuItem>
          )}
          {company.status !== "rejected" && (
            <DropdownMenuItem className={item} onSelect={() => actions.setStatus([company], "rejected")}>
              <Ban /> បដិសេធ
            </DropdownMenuItem>
          )}
          <DropdownMenuItem variant="destructive" className={item} onSelect={() => actions.remove([company])}>
            <Trash2 /> លុប
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <input
        ref={file}
        type="file"
        accept="image/*"
        hidden
        aria-label={`ឡូហ្គោ ${company.name}`}
        onChange={(event) => {
          actions.uploadLogo(company, event.target.files[0]);
          event.target.value = "";
        }}
      />
    </>
  );
};
