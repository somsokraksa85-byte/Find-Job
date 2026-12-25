// A job is open while it is published and its last day has not passed (Cambodian time)
const DAY = 24 * 60 * 60 * 1000;

/** "2027-01-23", today in Cambodia plus some days */
export const dayFromToday = (days = 0) =>
  new Date(Date.now() + 7 * 60 * 60 * 1000 + days * DAY).toISOString().slice(0, 10);

export const lastDay = (job) => String(job.deadline || "").slice(0, 10);

/** Days until the last day: 0 is today, negative is over */
export const daysLeft = (job) => Math.round((Date.parse(lastDay(job)) - Date.parse(dayFromToday())) / DAY);

export const isOver = (job) => daysLeft(job) < 0;

/** The status to show: a published job is over as soon as its last day has passed */
export const jobStatus = (job) => (job.status === "published" && isOver(job) ? "expired" : job.status);

export const isExpiring = (job) => jobStatus(job) === "published" && daysLeft(job) <= 7;

/** 23/1/2027 */
export const shortDay = (job) => {
  const [year, month, day] = lastDay(job).split("-").map(Number);
  return year ? `${day}/${month}/${year}` : "—";
};

const PERIOD = { hourly: " / ម៉ោង", yearly: " / ឆ្នាំ" };

/** Pay is per month unless it says something else */
export const salaryText = (job) => {
  const money = (value) => `$${Number(value).toLocaleString("en-US")}`;
  const [min, max] = [Number(job.salary_min), Number(job.salary_max)];
  if (!min && !max) return "ចរចា";
  const range = min && max ? `${money(min)} – ${money(max)}` : min ? `ចាប់ពី ${money(min)}` : `រហូតដល់ ${money(max)}`;
  return range + (PERIOD[job.salary_type] || "");
};

export const EXPERIENCE_LEVELS = [
  { value: "entry", label: "កម្រិតដំបូង" },
  { value: "junior", label: "Junior" },
  { value: "mid", label: "កម្រិតមធ្យម" },
  { value: "senior", label: "Senior" },
  { value: "manager", label: "អ្នកគ្រប់គ្រង" },
];

export const levelLabel = (value) => EXPERIENCE_LEVELS.find((level) => level.value === value)?.label || value;

export const EDUCATION_LEVELS = ["វិទ្យាល័យ", "វិជ្ជាជីវៈ", "បរិញ្ញាបត្ររង", "បរិញ្ញាបត្រ", "បរិញ្ញាបត្រជាន់ខ្ពស់"];
