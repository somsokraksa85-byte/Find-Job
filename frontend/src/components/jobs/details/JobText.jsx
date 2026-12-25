import React from "react";
import { Check } from "lucide-react";

const POINT = /^\s*[•\-*–]\s+/;

/** Lines that start with a dot or a dash become a list, the rest stays normal text */
const blocks = (text) =>
  text.split(/\r?\n/).reduce((list, line) => {
    const point = POINT.test(line);
    const last = list.at(-1);
    if (point && last?.points) last.points.push(line.replace(POINT, ""));
    else if (point) list.push({ points: [line.replace(POINT, "")] });
    else if (last?.lines) last.lines.push(line);
    else if (line.trim()) list.push({ lines: [line] });
    return list;
  }, []);

/** One part of the job text. Nothing is shown when it is empty. */
const JobText = ({ title, text }) => {
  if (!text?.trim()) return null;
  return (
    <section className="py-6 first:pt-0 last:pb-0">
      <h2 className="text-xl font-bold text-slate-900">{title}</h2>
      {blocks(text).map(({ points, lines }, index) =>
        points ? (
          <ul key={index} className="mt-3 space-y-2.5">
            {points.map((point, at) => (
              <li key={at} className="flex gap-3 leading-relaxed text-slate-700">
                <span className="mt-0.5 size-6 shrink-0 grid place-items-center rounded-full bg-blue-50 text-blue-700" aria-hidden="true">
                  <Check className="size-3.5" strokeWidth={3} />
                </span>
                <span className="min-w-0 break-words">{point}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p key={index} className="mt-3 leading-loose text-slate-700 whitespace-pre-line break-words">
            {lines.join("\n").trimEnd()}
          </p>
        ),
      )}
    </section>
  );
};

export default JobText;
