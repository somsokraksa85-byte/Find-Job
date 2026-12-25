import React from "react";
import { Link } from "react-router-dom";
import { Check, ChevronRight } from "lucide-react";

/** What is waiting. Finished tasks turn quiet with a check mark. tasks: [{ key, label, icon, to }] */
const TodoStrip = ({ tasks, todo }) => (
  <section aria-label="ការងារត្រូវធ្វើ" className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4">
    {tasks.map(({ key, label, icon: Icon, to }) => {
      const waiting = todo[key] > 0;
      return (
        <Link
          key={key}
          to={to}
          className={`flex items-center gap-3 px-4 py-3 rounded-2xl border transition-colors ${
            waiting ? "bg-amber-50 border-amber-200 hover:border-amber-400" : "bg-white border-slate-200 hover:border-blue-300"
          }`}
        >
          <Icon className={`size-5 shrink-0 ${waiting ? "text-amber-700" : "text-slate-400"}`} />
          <span className={`flex-1 min-w-0 text-sm truncate ${waiting ? "font-semibold text-amber-950" : "text-slate-600"}`}>
            {label}
          </span>
          {waiting ? (
            <>
              <span className="text-lg font-bold text-amber-950 leading-none">{todo[key]}</span>
              <ChevronRight className="size-4 text-amber-700" />
            </>
          ) : (
            <Check className="size-5 text-emerald-600" aria-label="រួចរាល់" />
          )}
        </Link>
      );
    })}
  </section>
);

export default TodoStrip;
