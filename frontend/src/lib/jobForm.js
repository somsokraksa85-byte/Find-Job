import { dayFromToday, lastDay } from "./jobs";

const TEXTS = ["title", "description", "responsibilities", "requirements", "location", "experience_level", "education"];
/** In the order of the page, so the first wrong one can be shown */
export const FIELD_ORDER = [
  "title", "category_id", "job_type_id", "vacancies", "salary_min", "salary_max", "location",
  "description", "responsibilities", "requirements", "experience_level", "education", "skills", "deadline",
];

/** What makes a job post complete. The names are also the ids of the inputs. */
export const JOB_PARTS = {
  title: "ចំណងជើង",
  category_id: "ប្រភេទការងារ",
  salary_min: "ប្រាក់ខែ",
  location: "ទីតាំង",
  description: "ការពិពណ៌នា",
  responsibilities: "ភារកិច្ច",
  requirements: "លក្ខខណ្ឌ",
  experience_level: "បទពិសោធន៍",
  skills: "ជំនាញ",
  deadline: "ថ្ងៃផុតកំណត់",
  image: "រូបភាព",
};

const number = (value) => (Number(value) ? String(Number(value)) : "");

/** Text values for the inputs. Without a job: an empty form. */
export const toForm = (job) => ({
  ...Object.fromEntries(TEXTS.map((name) => [name, job?.[name] || ""])),
  category_id: job?.category_id ? String(job.category_id) : "",
  job_type_id: String(job?.job_type_id || 1),
  // "range": the pay is shown, "talk": it is agreed later
  pay: job && !Number(job.salary_min) && !Number(job.salary_max) ? "talk" : "range",
  salary_min: number(job?.salary_min),
  salary_max: number(job?.salary_max),
  salary_type: job?.salary_type || "monthly",
  vacancies: String(job?.vacancies || 1),
  deadline: job ? lastDay(job) : dayFromToday(30),
  skills: (job?.skills || []).map((skill) => skill.id),
});

/** What the server gets */
export const toData = (form) => {
  const { pay, ...data } = form;
  TEXTS.forEach((name) => {
    data[name] = form[name].trim() || null;
  });
  const shown = pay === "range";
  data.salary_min = (shown && form.salary_min) || null;
  data.salary_max = (shown && form.salary_max) || null;
  data.vacancies = Number(form.vacancies);
  return data;
};

/** open: people will see it, so the pay and the last day must be right too */
export const findErrors = (form, open) => {
  const errors = {};
  if (!form.title.trim()) errors.title = "សូមសរសេរចំណងជើងការងារ";
  if (!form.category_id) errors.category_id = "សូមជ្រើសរើសប្រភេទការងារ";
  if (!form.location.trim()) errors.location = "សូមសរសេរទីតាំង";
  if (!form.description.trim()) errors.description = "សូមសរសេរអំពីការងារនេះ";
  if (!/^[1-9]\d{0,3}$/.test(form.vacancies)) errors.vacancies = "សូមសរសេរចំនួនចាប់ពី 1 ឡើងទៅ";
  if (form.pay === "range") {
    const [min, max] = [Number(form.salary_min), Number(form.salary_max)];
    if (min < 0 || max < 0) errors.salary_min = "ប្រាក់ខែមិនអាចតិចជាង 0";
    else if (open && !min && !max) errors.salary_min = "សូមសរសេរប្រាក់ខែ ឬជ្រើសរើស “ចរចា”";
    else if (min && max && max < min) errors.salary_max = "ត្រូវតែស្មើ ឬច្រើនជាងប្រាក់ខែទាបបំផុត";
  }
  if (!form.deadline) errors.deadline = "សូមជ្រើសរើសថ្ងៃផុតកំណត់";
  else if (open && form.deadline < dayFromToday()) errors.deadline = "ថ្ងៃនេះកន្លងទៅហើយ សូមជ្រើសរើសថ្ងៃថ្មី";
  return errors;
};
