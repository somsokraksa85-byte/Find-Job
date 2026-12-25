const DAYS = ["អាទិត្យ", "ចន្ទ", "អង្គារ", "ពុធ", "ព្រហស្បតិ៍", "សុក្រ", "សៅរ៍"];
const MONTHS = [
  "មករា",
  "កុម្ភៈ",
  "មីនា",
  "មេសា",
  "ឧសភា",
  "មិថុនា",
  "កក្កដា",
  "សីហា",
  "កញ្ញា",
  "តុលា",
  "វិច្ឆិកា",
  "ធ្នូ",
];

// Cambodia is always UTC+7, so read the UTC fields of a date moved 7 hours ahead.
// This keeps Cambodian time even when the computer is set to another time zone.
const inCambodia = (date) => new Date(date.getTime() + 7 * 60 * 60 * 1000);

/** ថ្ងៃព្រហស្បតិ៍ 24 ធ្នូ 2026 (written here because many browsers have no Khmer dates) */
export const khmerDate = (value) => {
  const date = inCambodia(value);
  return `ថ្ងៃ${DAYS[date.getUTCDay()]} ${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
};

const dayPeriod = (hour) => {
  if (hour < 5) return "យប់";
  if (hour < 12) return "ព្រឹក";
  if (hour < 13) return "ថ្ងៃត្រង់";
  if (hour < 17) return "រសៀល";
  if (hour < 19) return "ល្ងាច";
  return "យប់";
};

/** 22:05:09 becomes { time: "10:05:09", period: "យប់" } */
export const khmerTime = (value) => {
  const date = inCambodia(value);
  const hour = date.getUTCHours();
  const pad = (number) => String(number).padStart(2, "0");
  return {
    time: `${hour % 12 || 12}:${pad(date.getUTCMinutes())}:${pad(date.getUTCSeconds())}`,
    period: dayPeriod(hour),
  };
};

export const timeAgo = (value) => {
  if (!value) return "";
  const minutes = Math.floor((Date.now() - new Date(value)) / 60000);
  if (minutes < 1) return "ឥឡូវនេះ";
  if (minutes < 60) return `${minutes} នាទីមុន`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} ម៉ោងមុន`;
  return `${Math.floor(minutes / 1440)} ថ្ងៃមុន`;
};

/** 10:05 យប់ */
export const clockTime = (value) => {
  const { time, period } = khmerTime(new Date(value));
  return `${time.slice(0, -3)} ${period}`;
};

/** For a list of chats: the time today, the weekday this week, or the date */
export const chatTime = (value) => {
  if (!value) return "";
  const date = inCambodia(new Date(value));
  if (dayKey(value) === dayKey(Date.now())) return clockTime(value);
  if (Date.now() - new Date(value) < 6 * 24 * 60 * 60 * 1000) return DAYS[date.getUTCDay()];
  return `${date.getUTCDate()}/${date.getUTCMonth() + 1}/${String(date.getUTCFullYear()).slice(2)}`;
};

/** The day in Cambodia, to compare two dates: 2026-12-24 */
export const dayKey = (value) => inCambodia(new Date(value)).toISOString().slice(0, 10);

/** ថ្ងៃនេះ, ម្សិលមិញ, or the full date */
export const dayLabel = (value) => {
  const day = dayKey(value);
  if (day === dayKey(Date.now())) return "ថ្ងៃនេះ";
  if (day === dayKey(Date.now() - 24 * 60 * 60 * 1000)) return "ម្សិលមិញ";
  return khmerDate(new Date(value));
};
