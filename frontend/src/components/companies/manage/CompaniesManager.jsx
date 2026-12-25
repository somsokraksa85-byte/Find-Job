import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Eye, EyeOff, Trash2 } from "lucide-react";
import { confirmDialog } from "@/components/common/ConfirmDialog";
import EmptyState from "@/components/common/EmptyState";
import FilterChips from "@/components/common/FilterChips";
import SearchInput from "@/components/common/SearchInput";
import BulkBar from "@/components/common/manage/BulkBar";
import FilterBar from "@/components/common/manage/FilterBar";
import FilterSelect from "@/components/common/manage/FilterSelect";
import PageFooter from "@/components/common/manage/PageFooter";
import { checkImage, useManagedRows, useView } from "@/hooks/useManagedRows";
import { useQueryText } from "@/hooks/useQueryText";
import { COMPANY_STATUS } from "@/lib/status";
import { companies as companiesApi } from "@/services/api";
import CompanyGrid from "./CompanyGrid";
import { byAdmin } from "./CompanyParts";
import CompanyTable from "./CompanyTable";

const SORTS = {
  newest: { label: "ថ្មីបំផុត", compare: (a, b) => new Date(b.created_at) - new Date(a.created_at) },
  jobs: { label: "ការងារច្រើនបំផុត", compare: (a, b) => (b.jobs_count || 0) - (a.jobs_count || 0) },
  name: { label: "ឈ្មោះ A–Z", compare: (a, b) => a.name.localeCompare(b.name) },
};

const DONE = {
  approved: "បានបង្ហាញក្រុមហ៊ុន និងការងាររបស់វា",
  suspended: "បានលាក់ក្រុមហ៊ុន និងការងាររបស់វា",
  pending: "បានដាក់ឱ្យរង់ចាំអនុម័ត",
  rejected: "បានបដិសេធក្រុមហ៊ុន",
};

const NO_FILTERS = { industry: "", city: "", size: "", source: "" };

/** [[value, value]] of everything these companies use, sorted */
const choices = (list, key) =>
  [...new Set(list.map((company) => company[key]).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((value) => [value, value]);

/** All companies as a table or as cards, with search, filters, and a switch to show or hide each one */
const CompaniesManager = ({ companies, setCompanies, onEdit }) => {
  const [params] = useSearchParams();
  const [search, setSearch] = useQueryText();
  const [show, setShow] = useState(() => (COMPANY_STATUS[params.get("show")] ? params.get("show") : "all"));
  const [filters, setFilters] = useState(NO_FILTERS);
  const [sort, setSort] = useState("newest");
  const [view, setView] = useView("companies-view");

  const term = search.trim().toLowerCase();
  const matching = companies.filter(
    (company) =>
      [company.name, company.industry, company.city, company.email, company.user?.name, company.user?.email].some((text) =>
        text?.toLowerCase().includes(term),
      ) &&
      (!filters.industry || company.industry === filters.industry) &&
      (!filters.city || company.city === filters.city) &&
      (!filters.size || company.company_size === filters.size) &&
      (!filters.source || byAdmin(company) === (filters.source === "admin")),
  );
  const visible = matching.filter((company) => show === "all" || company.status === show).sort(SORTS[sort].compare);
  const { rows, chosen, selected, toggle, togglePage, clearSelected, busy, run, setPage, paging } = useManagedRows(
    visible,
    setCompanies,
  );
  const filtered = Boolean(term) || Object.values(filters).some(Boolean) || show !== "all";

  const change = (setter) => (value) => {
    setter(value);
    setPage(1);
  };
  const setFilter = (key) => change((value) => setFilters((prev) => ({ ...prev, [key]: value })));
  const clear = () => {
    setSearch("");
    setFilters(NO_FILTERS);
    setShow("all");
    setPage(1);
  };

  const setStatus = (targets, status) =>
    run(
      targets,
      async (company) => {
        await companiesApi.updateStatus(company.id, status);
        return { status };
      },
      DONE[status],
    );

  const remove = async (targets) => {
    const jobs = targets.reduce((sum, company) => sum + (company.jobs_count || 0), 0);
    const names = targets.length === 1 ? `"${targets[0].name}"` : targets.length;
    const lost = jobs ? ` ការងារ ${jobs} និងពាក្យសុំរបស់វាក៏នឹងត្រូវលុបដែរ។` : "";
    if (!(await confirmDialog(`តើអ្នកចង់លុបក្រុមហ៊ុន ${names} មែនទេ?${lost}`, { action: "លុប" }))) return;
    await run(
      targets,
      async (company) => {
        await companiesApi.delete(company.id);
        return null;
      },
      "បានលុបក្រុមហ៊ុន",
    );
  };

  const uploadLogo = (company, file) => {
    if (!file || !checkImage(file)) return;
    run(
      [company],
      async () => {
        const { logo, logo_url } = (await companiesApi.adminUploadLogo(company.id, file)).data.data;
        return { logo, logo_url };
      },
      "បានប្តូរឡូហ្គោ",
    );
  };

  const list = {
    companies: rows,
    actions: { busy, edit: onEdit, setStatus, remove, uploadLogo },
    selected,
    onSelect: toggle,
  };

  return (
    <div>
      <SearchInput value={search} onChange={change(setSearch)} placeholder="ស្វែងរកឈ្មោះ វិស័យ ទីក្រុង ឬអ៊ីមែល" />
      <FilterChips
        label="ស្ថានភាព"
        value={show}
        onChange={change(setShow)}
        options={[
          { value: "all", label: "ទាំងអស់", count: matching.length },
          ...Object.entries(COMPANY_STATUS).map(([value, { label }]) => ({
            value,
            label,
            count: matching.filter((company) => company.status === value).length,
          })),
        ]}
      />

      <FilterBar view={view} onView={setView} onClear={filtered ? clear : undefined}>
        <FilterSelect label="វិស័យ" all="គ្រប់វិស័យ" value={filters.industry} onChange={setFilter("industry")} options={choices(companies, "industry")} />
        <FilterSelect label="ទីក្រុង" all="គ្រប់ទីក្រុង" value={filters.city} onChange={setFilter("city")} options={choices(companies, "city")} />
        <FilterSelect label="ចំនួនបុគ្គលិក" all="គ្រប់ទំហំ" value={filters.size} onChange={setFilter("size")} options={choices(companies, "company_size")} />
        <FilterSelect
          label="ប្រភព"
          all="គ្រប់ប្រភព"
          value={filters.source}
          onChange={setFilter("source")}
          options={[
            ["admin", "បង្កើតដោយ Admin"],
            ["employer", "និយោជកចុះឈ្មោះ"],
          ]}
        />
        <FilterSelect label="តម្រៀប" value={sort} onChange={change(setSort)} options={Object.entries(SORTS).map(([id, item]) => [id, item.label])} />
      </FilterBar>

      <BulkBar
        count={chosen.length}
        onClear={clearSelected}
        actions={[
          { label: "អនុម័ត", icon: Eye, onClick: () => setStatus(chosen, "approved") },
          { label: "លាក់", icon: EyeOff, onClick: () => setStatus(chosen, "suspended") },
          { label: "លុប", icon: Trash2, onClick: () => remove(chosen), danger: true },
        ]}
      />

      {rows.length === 0 ? (
        <EmptyState
          mood={companies.length ? "search" : "sleepy"}
          title="មិនមានក្រុមហ៊ុន"
          description={companies.length ? "គ្មានក្រុមហ៊ុនត្រូវនឹងតម្រងរបស់អ្នកទេ" : "ចុច «បន្ថែមក្រុមហ៊ុន» ដើម្បីបង្កើត"}
          actionText={filtered ? "សម្អាតតម្រង" : undefined}
          onAction={clear}
        />
      ) : (
        <>
          {/* A table does not fit on phones and tablets, so they always get the cards */}
          {view === "table" && (
            <div className="hidden xl:block">
              <CompanyTable {...list} onSelectAll={togglePage} />
            </div>
          )}
          <div className={view === "table" ? "xl:hidden" : ""}>
            <CompanyGrid {...list} />
          </div>
          <PageFooter {...paging} />
        </>
      )}
    </div>
  );
};

export default CompaniesManager;
