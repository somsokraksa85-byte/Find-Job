import React from "react";

const DOTS = {
  wrong: { label: "មានកំហុស", className: "bg-rose-500" },
  edited: { label: "មិនទាន់រក្សាទុក", className: "bg-[#ffc629]" },
};

/** The parts of a settings page: a list on the left, on small screens a row that scrolls. `dotOf` gives "wrong" or "edited". */
const SettingsNav = ({ tabs, openId, onOpen, dotOf }) => (
  <nav
    aria-label="ផ្នែកនៃការកំណត់"
    className="flex lg:flex-col gap-1.5 mb-5 lg:mb-0 overflow-x-auto lg:overflow-visible -mx-4 px-4 md:mx-0 md:px-0 lg:sticky lg:top-24 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
  >
    {tabs.map((tab) => {
      const { id, label, icon: Icon } = tab;
      const open = id === openId;
      const dot = DOTS[dotOf?.(tab)];
      return (
        <button
          key={id}
          type="button"
          aria-current={open ? "page" : undefined}
          onClick={() => onOpen(id)}
          className={`h-11 px-4 shrink-0 flex items-center gap-3 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
            open
              ? "bg-blue-600 text-white"
              : "bg-white border border-slate-200 text-slate-600 lg:border-transparent lg:bg-transparent hover:bg-slate-100"
          }`}
        >
          <Icon className="size-5" />
          <span className="lg:flex-1 text-left">{label}</span>
          {dot && <span role="img" aria-label={dot.label} className={`size-2 rounded-full ${dot.className}`} />}
        </button>
      );
    })}
  </nav>
);

export default SettingsNav;
