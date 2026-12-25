import React from "react";
import { Link } from "react-router-dom";

/** White card with a title. `to` adds a "see all" link, `action` any other control. */
const Panel = ({ title, note, to, action, className = "", children }) => (
  <section className={`min-w-0 bg-white border border-slate-200 rounded-2xl p-5 ${className}`}>
    <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
      <div className="min-w-0">
        <h2 className="text-base font-bold text-slate-900">{title}</h2>
        {note && <p className="text-sm text-slate-500 mt-0.5">{note}</p>}
      </div>
      {action}
      {to && (
        <Link to={to} className="text-sm font-semibold text-blue-600 hover:underline">
          មើលទាំងអស់
        </Link>
      )}
    </div>
    {children}
  </section>
);

export default Panel;
