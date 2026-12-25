import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Briefcase, Building2, Search, UserCircle } from "lucide-react";
import { adminApplications, applications, companies, jobs, users } from "../../services/api";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

const rows = (res) => res.data?.data || [];

// What each role can find, loaded when the search opens
const LOADERS = {
  admin: async () => {
    const [jobsRes, companiesRes, usersRes, appsRes] = await Promise.all([
      jobs.adminGetAll(),
      companies.adminGetAll(),
      users.getAll(),
      adminApplications.getAll(),
    ]);
    return [
      { heading: "ការងារ", icon: Briefcase, to: "/admin/jobs", items: rows(jobsRes).map((job) => [job.id, job.title, job.company?.name]) },
      { heading: "ក្រុមហ៊ុន", icon: Building2, to: "/admin/companies", items: rows(companiesRes).map((company) => [company.id, company.name, company.industry]) },
      { heading: "អ្នកប្រើ", icon: UserCircle, to: "/admin/users", items: rows(usersRes).map((user) => [user.id, user.name, user.email]) },
      { heading: "ពាក្យសុំ", icon: UserCircle, to: "/admin/applications", items: rows(appsRes).map((app) => [app.id, app.user?.name, app.job?.title]) },
    ];
  },
  employer: async () => {
    const [jobsRes, appsRes] = await Promise.all([jobs.getEmployerJobs(), applications.getEmployerApplications()]);
    return [
      { heading: "ការងារ", icon: Briefcase, to: "/employer/jobs", items: rows(jobsRes).map((job) => [job.id, job.title, job.location]) },
      { heading: "បេក្ខជន", icon: UserCircle, to: "/employer/applications", items: rows(appsRes).map((app) => [app.id, app.user?.name, app.job?.title]) },
    ];
  },
};

/** Search box in the dashboard bar. Ctrl+K opens it. */
const DashboardSearch = ({ role, pages }) => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [groups, setGroups] = useState([]);

  useEffect(() => {
    const handleKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, []);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    LOADERS[role]?.()
      .then(setGroups)
      .catch(() => {});
  }, [open, role]);

  const go = (path) => {
    setOpen(false);
    navigate(path);
  };
  const itemClass = "gap-3 px-3 py-2.5 rounded-xl cursor-pointer";

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="ស្វែងរក"
        className="size-11 md:w-full md:max-w-sm md:px-4 flex items-center justify-center md:justify-start gap-3 rounded-full bg-white border border-slate-200 text-slate-500 hover:bg-slate-50"
      >
        <Search className="w-5 h-5 shrink-0" />
        <span className="hidden md:block flex-1 text-left text-sm truncate">ស្វែងរក...</span>
        <kbd className="hidden lg:block text-xs font-semibold px-1.5 py-0.5 rounded-md border border-slate-200">
          Ctrl K
        </kbd>
      </button>

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="ស្វែងរក"
        description="ស្វែងរកទំព័រ និងទិន្នន័យ"
        className="top-20 md:top-28 translate-y-0 sm:max-w-xl rounded-2xl"
      >
        <Command>
          <CommandInput
            value={query}
            onValueChange={setQuery}
            placeholder={role === "admin" ? "ទំព័រ ការងារ ក្រុមហ៊ុន ឬអ្នកប្រើ..." : "ទំព័រ ការងារ ឬបេក្ខជន..."}
            className="text-base"
          />
          <CommandList className="max-h-[55dvh] p-1">
            <CommandEmpty>រកមិនឃើញអ្វីទេ</CommandEmpty>
            <CommandGroup heading="ទំព័រ">
              {pages.map((page) => (
                <CommandItem
                  key={page.to}
                  value={`page ${page.to} ${page.label}`}
                  className={itemClass}
                  onSelect={() => go(page.to)}
                >
                  <page.icon />
                  {page.label}
                </CommandItem>
              ))}
            </CommandGroup>
            {query.trim() &&
              groups.map(({ heading, icon: Icon, to, items }) => (
                <CommandGroup key={heading} heading={heading}>
                  {items.map(([id, title, note]) => (
                    <CommandItem
                      key={id}
                      value={`${to} ${id} ${title} ${note || ""}`}
                      className={itemClass}
                      onSelect={() => go(`${to}?q=${encodeURIComponent(title)}`)}
                    >
                      <Icon />
                      <span className="min-w-0">
                        <span className="block font-semibold truncate">{title}</span>
                        {note && <span className="block text-xs text-muted-foreground truncate">{note}</span>}
                      </span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
};

export default DashboardSearch;
