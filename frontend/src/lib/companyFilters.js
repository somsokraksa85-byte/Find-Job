import { COMPANY_SIZES } from "./companyProfile";

/** The filters of the companies page, with the same names in the address and on the server */
const FILTERS = { search: false, location: false, industry: true, size: true, rating: false, hiring: false, following: false };

export const COMPANY_SORTS = [
  { value: "", label: "ការងារច្រើនបំផុត" },
  { value: "rating", label: "ពិន្ទុខ្ពស់បំផុត" },
  { value: "newest", label: "ថ្មីបំផុត" },
  { value: "name", label: "តាមឈ្មោះ" },
];

export const readCompanyFilters = (params) =>
  Object.fromEntries(
    Object.entries(FILTERS).map(([key, many]) => {
      const value = params.get(key) || "";
      return [key, many ? value.split(",").filter(Boolean) : value];
    }),
  );

/** The choices to show for each filter. choices: from /companies/filters */
export const companyFilterGroups = ({ industries, sizes }, isSeeker) => [
  { param: "hiring", label: "កំពុងជ្រើសរើស", toggle: true, options: [{ value: "1", label: "កំពុងជ្រើសរើស" }] },
  ...(isSeeker ? [{ param: "following", label: "កំពុងតាមដាន", toggle: true, options: [{ value: "1", label: "កំពុងតាមដាន" }] }] : []),
  { param: "industry", label: "វិស័យ", many: true, options: industries.map(({ name, count }) => ({ value: name, label: name, count })) },
  {
    param: "size",
    label: "ចំនួនបុគ្គលិក",
    many: true,
    options: [...sizes]
      .sort((a, b) => COMPANY_SIZES.indexOf(a.name) - COMPANY_SIZES.indexOf(b.name))
      .map(({ name, count }) => ({ value: name, label: `${name} នាក់`, count })),
  },
  { param: "rating", label: "ពិន្ទុ", options: ["4", "3", "2"].map((value) => ({ value, label: `ចាប់ពី ${value} ផ្កាយ` })) },
];
