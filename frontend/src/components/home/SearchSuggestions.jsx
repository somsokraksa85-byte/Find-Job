import React from "react";
import { Clock, LayoutGrid, Loader2, Search } from "lucide-react";
import { JobImage } from "@/components/jobs/manage/JobParts";
import { CommandGroup, CommandItem } from "@/components/ui/command";
import { salaryText } from "@/lib/jobs";

const item = "gap-3 px-3 min-h-12 rounded-xl text-[15px] cursor-pointer [&>svg]:size-5";

const Row = ({ company, title, text }) => (
  <>
    <JobImage job={{ company }} className="size-10" />
    <span className="min-w-0 flex-1">
      <span className="block font-semibold truncate">{title}</span>
      {text && <span className="block text-sm text-slate-500 truncate">{text}</span>}
    </span>
  </>
);

/** Items for a cmdk list: matches while typing, the last searches and categories before that */
const SearchSuggestions = ({ search, categories }) => {
  const { term, location, found, searching, recent, clearRecent } = search;
  const none = found.total === 0 && !searching;
  return (
    <>
      <CommandGroup>
        <CommandItem value="search-all" className={item} onSelect={() => search.search()}>
          {searching ? <Loader2 className="animate-spin" /> : <Search />}
          <span className="min-w-0 flex-1 font-semibold truncate">
            {none
              ? "រកមិនឃើញការងារ សូមសាកពាក្យផ្សេង"
              : term
                ? `ការងារសម្រាប់ «${term}»`
                : location
                  ? `ការងារនៅ${location}`
                  : "មើលការងារទាំងអស់"}
          </span>
          {found.total > 0 && !searching && <span className="text-sm font-semibold text-blue-700">{found.total}</span>}
        </CommandItem>
      </CommandGroup>
      {found.jobs.length > 0 && (
        <CommandGroup heading="ការងារ">
          {found.jobs.map((job) => (
            <CommandItem key={job.id} value={`job-${job.id}`} className={item} onSelect={() => search.open(`/jobs/${job.id}`)}>
              <Row company={job.company} title={job.title} text={[job.company?.name, job.location, salaryText(job)].filter(Boolean).join(" · ")} />
            </CommandItem>
          ))}
        </CommandGroup>
      )}
      {found.companies.length > 0 && (
        <CommandGroup heading="ក្រុមហ៊ុន">
          {found.companies.map((company) => (
            <CommandItem key={company.id} value={`company-${company.id}`} className={item} onSelect={() => search.open(`/companies/${company.id}`)}>
              <Row company={company} title={company.name} text={company.industry} />
            </CommandItem>
          ))}
        </CommandGroup>
      )}
      {!term && recent.length > 0 && (
        <CommandGroup heading="ធ្លាប់ស្វែងរក">
          {recent.map((words) => (
            <CommandItem key={words} value={`recent-${words}`} className={item} onSelect={() => search.search(words)}>
              <Clock className="text-slate-400" /> <span className="truncate">{words}</span>
            </CommandItem>
          ))}
          <CommandItem value="recent-clear" className={`${item} text-sm text-slate-500`} onSelect={clearRecent}>
            សម្អាតប្រវត្តិស្វែងរក
          </CommandItem>
        </CommandGroup>
      )}
      {!term && !location && categories.length > 0 && (
        <CommandGroup heading="ប្រភេទការងារ">
          {categories.map(({ id, name, icon: Icon, jobsCount }) => (
            <CommandItem key={id} value={`category-${id}`} className={item} onSelect={() => search.open(`/jobs?category=${id}`)}>
              {Icon ? <Icon className="text-slate-400" /> : <LayoutGrid />}
              <span className="flex-1 truncate">{name}</span>
              <span className="text-sm text-slate-500">{jobsCount}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      )}
    </>
  );
};

export default SearchSuggestions;
