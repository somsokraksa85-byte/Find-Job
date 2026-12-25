import { EXPERIENCE_LEVELS } from "./jobs";

/**
 * The filters of the job list. The address of the page holds them, so the back button and shared links work.
 * `param` is the name in the address, `api` the name on the server, `many` allows several choices.
 */
const FILTERS = [
  { param: "search", api: "search" },
  { param: "location", api: "location" },
  { param: "category", api: "category_id", many: true },
  { param: "job_type", api: "job_type_id", many: true },
  { param: "experience", api: "experience_level", many: true },
  { param: "salary_min", api: "salary_min" },
  { param: "salary_max", api: "salary_max" },
  { param: "posted", api: "posted" },
];

export const SORTS = [
  { value: "", label: "ថ្មីបំផុត", api: {} },
  { value: "ending", label: "ជិតផុតកំណត់", api: { sort_by: "deadline", sort_order: "asc" } },
  { value: "pay", label: "ប្រាក់ខែខ្ពស់បំផុត", api: { sort_by: "salary_max", sort_order: "desc" } },
  { value: "pay_low", label: "ប្រាក់ខែទាបបំផុត", api: { sort_by: "salary_min", sort_order: "asc" } },
];

const money = (value) => `$${Number(value).toLocaleString("en-US")}`;
export const PAY_STEPS = [200, 300, 500, 800, 1000, 1500].map((pay) => ({ value: String(pay), label: `ចាប់ពី ${money(pay)}` }));
export const POSTED = [
  { value: "1", label: "24 ម៉ោងចុងក្រោយ" },
  { value: "7", label: "7 ថ្ងៃចុងក្រោយ" },
  { value: "30", label: "30 ថ្ងៃចុងក្រោយ" },
];

/** Old links use the names of the server */
export const readFilters = (params) =>
  Object.fromEntries(
    FILTERS.map(({ param, api, many }) => {
      const value = params.get(param) || params.get(api) || "";
      return [param, many ? value.split(",").filter(Boolean) : value];
    }),
  );

export const toAddress = (filters, sort, page) => {
  const params = new URLSearchParams();
  Object.entries({ ...filters, sort, page: page > 1 ? page : "" }).forEach(([key, value]) => {
    const text = String(value ?? "");
    if (text) params.set(key, text);
  });
  return params;
};

export const toRequest = (filters, sort, page, perPage) => ({
  ...Object.fromEntries(FILTERS.map(({ param, api }) => [api, String(filters[param])]).filter(([, value]) => value)),
  ...SORTS.find(({ value }) => value === sort)?.api,
  page,
  per_page: perPage,
});

/** The choices to show for each filter */
export const filterGroups = (categories, types) => [
  { param: "category", label: "ប្រភេទការងារ", many: true, options: categories.map(({ id, name, jobsCount }) => ({ value: String(id), label: name, count: jobsCount })) },
  { param: "job_type", label: "ទម្រង់ការងារ", many: true, options: types.filter((type) => type.jobs_count).map((type) => ({ value: String(type.id), label: type.name, count: type.jobs_count })) },
  { param: "salary_min", label: "ប្រាក់ខែ", options: PAY_STEPS },
  { param: "experience", label: "បទពិសោធន៍", many: true, options: EXPERIENCE_LEVELS },
  { param: "posted", label: "ថ្ងៃប្រកាស", options: POSTED },
];

/** One small label for each choice that is on: { key, label, off } where off is the filters without it */
export const activeChoices = (filters, groups) => {
  const list = [];
  if (filters.search) list.push({ key: "search", label: `«${filters.search}»`, off: { ...filters, search: "" } });
  if (filters.location) list.push({ key: "location", label: filters.location, off: { ...filters, location: "" } });
  groups.forEach(({ param, options }) =>
    [filters[param]].flat().filter(Boolean).forEach((value) => {
      const pay = param === "salary_min" ? `ចាប់ពី ${money(value)}` : value;
      list.push({
        key: `${param}-${value}`,
        label: options.find((option) => option.value === value)?.label || pay,
        off: { ...filters, [param]: Array.isArray(filters[param]) ? filters[param].filter((item) => item !== value) : "" },
      });
    }),
  );
  if (filters.salary_max) list.push({ key: "salary_max", label: `រហូតដល់ ${money(filters.salary_max)}`, off: { ...filters, salary_max: "" } });
  return list;
};
