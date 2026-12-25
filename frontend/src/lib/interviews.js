import { clockTime, dayKey, dayLabel } from "./date";

/** The interview that still counts: not cancelled and not finished */
export const nextInterview = (application) =>
  application.interviews?.find((interview) => ["scheduled", "rescheduled"].includes(interview.status));

export const isAhead = (interview) => Boolean(interview) && new Date(interview.scheduled_at) > Date.now();

/** ថ្ងៃសៅរ៍ 26 ធ្នូ 2026 · 9:00 ព្រឹក */
export const interviewTime = (interview) => `${dayLabel(interview.scheduled_at)} · ${clockTime(interview.scheduled_at)}`;

// The boxes for day and time always mean Cambodian time, whatever the computer is set to
export const toInputs = (value) => {
  const moved = new Date(new Date(value).getTime() + 7 * 60 * 60 * 1000).toISOString();
  return { day: moved.slice(0, 10), time: moved.slice(11, 16) };
};
export const fromInputs = ({ day, time }) => new Date(`${day}T${time}:00+07:00`);
export const todayInput = () => dayKey(Date.now());
