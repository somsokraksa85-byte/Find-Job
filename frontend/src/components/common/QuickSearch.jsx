import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Briefcase, Building2, LayoutGrid, Loader2, Search } from "lucide-react";
import { categories, companies, jobs } from "../../services/api";
import {
  Command,
  CommandDialog,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

/** Search window for jobs and companies. Opens with Ctrl+K (or Cmd+K) anywhere. */
const QuickSearch = ({ open, onOpenChange }) => {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState({ jobs: [], companies: [] });
  const [categoryList, setCategoryList] = useState([]);
  const [searching, setSearching] = useState(false);
  const term = query.trim();

  useEffect(() => {
    const handleKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(true);
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onOpenChange]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    categories
      .getAll()
      .then((res) => setCategoryList(res.data?.data || []))
      .catch(() => {});
  }, [open]);

  useEffect(() => {
    if (!term) {
      setResults({ jobs: [], companies: [] });
      setSearching(false);
      return undefined;
    }
    let active = true;
    setSearching(true);
    const timer = setTimeout(async () => {
      const [jobsRes, companiesRes] = await Promise.all([
        jobs.getAll({ search: term, per_page: 5 }).catch(() => null),
        companies.search({ q: term }).catch(() => null),
      ]);
      if (!active) return;
      setResults({
        jobs: jobsRes?.data?.data?.data || [],
        companies: (companiesRes?.data?.data?.data || []).slice(0, 4),
      });
      setSearching(false);
    }, 250);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [term]);

  const go = (path) => {
    onOpenChange(false);
    // The marker tells the job list to read its filters again if it is already open
    navigate(path, { state: { quickSearch: Date.now() } });
  };

  const itemClass = "gap-3 px-3 py-3 rounded-xl cursor-pointer";

  return (
    <CommandDialog
      open={open}
      onOpenChange={onOpenChange}
      title="ស្វែងរក"
      description="ស្វែងរកការងារ និងក្រុមហ៊ុន"
      className="top-20 md:top-28 translate-y-0 sm:max-w-xl rounded-2xl"
    >
      {/* The server does the searching, so the list is not filtered again here */}
      <Command shouldFilter={false}>
        <CommandInput
          value={query}
          onValueChange={setQuery}
          placeholder="ស្វែងរកការងារ ឬក្រុមហ៊ុន..."
          className="text-base"
        />
        <CommandList className="max-h-[55dvh] p-1">
          {term ? (
            <>
              <CommandGroup>
                <CommandItem
                  value="search-all"
                  className={itemClass}
                  onSelect={() => go(`/jobs?search=${encodeURIComponent(term)}`)}
                >
                  {searching ? <Loader2 className="animate-spin" /> : <Search />}
                  មើលការងារទាំងអស់សម្រាប់ «{term}»
                </CommandItem>
              </CommandGroup>
              {results.jobs.length > 0 && (
                <CommandGroup heading="ការងារ">
                  {results.jobs.map((job) => (
                    <CommandItem
                      key={job.id}
                      value={`job-${job.id}`}
                      className={itemClass}
                      onSelect={() => go(`/jobs/${job.id}`)}
                    >
                      <Briefcase />
                      <span className="min-w-0">
                        <span className="block font-semibold truncate">{job.title}</span>
                        <span className="block text-xs text-muted-foreground truncate">
                          {job.company?.name} · {job.location}
                        </span>
                      </span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              {results.companies.length > 0 && (
                <CommandGroup heading="ក្រុមហ៊ុន">
                  {results.companies.map((company) => (
                    <CommandItem
                      key={company.id}
                      value={`company-${company.id}`}
                      className={itemClass}
                      onSelect={() => go(`/companies/${company.id}`)}
                    >
                      <Building2 />
                      <span className="font-semibold truncate">{company.name}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </>
          ) : (
            <CommandGroup heading="ប្រភេទការងារ">
              {categoryList.map((category) => (
                <CommandItem
                  key={category.id}
                  value={`category-${category.id}`}
                  className={itemClass}
                  onSelect={() => go(`/jobs?category=${category.id}`)}
                >
                  <LayoutGrid />
                  <span className="flex-1 truncate">{category.name}</span>
                  <span className="text-xs text-muted-foreground">{category.jobs_count || 0}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </Command>
    </CommandDialog>
  );
};

export default QuickSearch;
