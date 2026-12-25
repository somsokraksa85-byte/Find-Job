import React, { useMemo, useState } from "react";
import { Check, Plus, Search, X } from "lucide-react";
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

/**
 * Choose skills by searching, or from the ones most jobs ask for. value: ids
 * With onCreate(name) a skill that is not in the list can be added. showChosen: false when the page lists them itself.
 */
const SkillPicker = ({ skills, value, onChange, onCreate, showChosen = true }) => {
  const [search, setSearch] = useState("");
  const typed = search.trim();
  const [open, setOpen] = useState(false);
  const popular = useMemo(
    () => [...skills].sort((a, b) => (b.jobs_count || 0) - (a.jobs_count || 0)).slice(0, 12),
    [skills],
  );
  const chosen = value.map((id) => skills.find((skill) => skill.id === id)).filter(Boolean);
  const suggestions = popular.filter((skill) => !value.includes(skill.id)).slice(0, 8);
  const toggle = (id) => onChange(value.includes(id) ? value.filter((other) => other !== id) : [...value, id]);

  return (
    <div className="space-y-3">
      {showChosen && chosen.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="ជំនាញដែលបានជ្រើស">
          {chosen.map((skill) => (
            <li key={skill.id} className="inline-flex items-center h-10 pl-4 pr-1 rounded-full bg-blue-600 text-white text-sm font-semibold">
              {skill.name}
              <button
                type="button"
                onClick={() => toggle(skill.id)}
                aria-label={`ដក ${skill.name}`}
                className="size-8 ml-1 grid place-items-center rounded-full hover:bg-white/20 cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            id="skills"
            type="button"
            className="w-full h-12 px-4 flex items-center gap-3 rounded-lg border border-input bg-white text-left text-sm text-slate-500 hover:border-blue-400 transition-colors cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <Search className="size-4" /> ស្វែងរកជំនាញ
          </button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-(--radix-popover-trigger-width) p-0">
          <Command>
            <CommandInput placeholder="ឧទាហរណ៍៖ Excel" value={search} onValueChange={setSearch} />
            <CommandList>
              <CommandEmpty>រកមិនឃើញជំនាញនេះទេ</CommandEmpty>
              {skills.map((skill) => (
                <CommandItem key={skill.id} value={skill.name} onSelect={() => toggle(skill.id)} className="min-h-10">
                  <span className="size-5 grid place-items-center rounded-md border border-slate-300">
                    {value.includes(skill.id) && <Check className="size-4 text-blue-600" />}
                  </span>
                  {skill.name}
                </CommandItem>
              ))}
              {onCreate && typed && !skills.some((skill) => skill.name.toLowerCase() === typed.toLowerCase()) && (
                <CommandItem
                  value={typed}
                  className="min-h-10 font-semibold text-blue-700"
                  onSelect={() => {
                    onCreate(typed);
                    setSearch("");
                  }}
                >
                  <Plus className="size-5" /> បន្ថែម “{typed}”
                </CommandItem>
              )}
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {suggestions.length > 0 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="ជំនាញពេញនិយម">
          {suggestions.map((skill) => (
            <button
              key={skill.id}
              type="button"
              onClick={() => toggle(skill.id)}
              className="inline-flex items-center gap-1.5 min-h-10 px-3.5 rounded-full border border-dashed border-slate-300 text-sm font-semibold text-slate-700 hover:border-blue-500 hover:text-blue-700 transition-colors cursor-pointer"
            >
              <Plus className="size-4" /> {skill.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default SkillPicker;
