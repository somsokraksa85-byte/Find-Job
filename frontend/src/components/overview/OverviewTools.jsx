import React from "react";
import toast from "react-hot-toast";
import { Download, RefreshCw, SlidersHorizontal } from "lucide-react";
import Segments from "@/components/common/Segments";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PERIODS } from "@/hooks/useOverview";
import { downloadCsv } from "@/lib/csv";

const saveFile = ({ series, days }, columns) =>
  downloadCsv(`orkas-${days}-days-${series.at(-1).date}`, [
    ["ថ្ងៃ", ...columns.map((column) => `${column.label}ថ្មី`)],
    ...series.map((day) => [day.date, ...columns.map((column) => day[column.key])]),
  ]);

/**
 * Period, refresh, Excel file, and which sections show.
 * overview: from useOverview(). sections: { key: label }. columns of the file: [{ key, label }]
 */
const OverviewTools = ({ overview, sections, columns }) => {
  const { data, busy, load, days, setDays, shows, toggle } = overview;
  const refresh = async () => {
    if (await load()) toast.success("បានធ្វើបច្ចុប្បន្នភាព");
    else toast.error("មិនអាចទាញយកទិន្នន័យបានទេ");
  };

  return (
    <>
      <Segments label="រយៈពេល" options={PERIODS} value={days} onChange={setDays} />
      <Button variant="outline" className="size-10 rounded-xl" aria-label="ធ្វើបច្ចុប្បន្នភាព" title="ធ្វើបច្ចុប្បន្នភាព" disabled={busy} onClick={refresh}>
        <RefreshCw className={busy ? "animate-spin" : ""} />
      </Button>
      <Button variant="outline" className="size-10 rounded-xl" aria-label="ទាញយកជា Excel (CSV)" title="ទាញយកជា Excel (CSV)" onClick={() => saveFile(data, columns)}>
        <Download />
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" className="size-10 rounded-xl" aria-label="ជ្រើសរើសផ្នែកដែលបង្ហាញ" title="ជ្រើសរើសផ្នែកដែលបង្ហាញ">
            <SlidersHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60 p-2 rounded-2xl">
          <DropdownMenuLabel>បង្ហាញលើទំព័រនេះ</DropdownMenuLabel>
          {Object.entries(sections).map(([section, label]) => (
            <DropdownMenuCheckboxItem
              key={section}
              checked={shows(section)}
              onCheckedChange={() => toggle(section)}
              onSelect={(event) => event.preventDefault()}
              className="py-2.5 cursor-pointer"
            >
              {label}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};

export default OverviewTools;
