import React, { useEffect, useState } from "react";

const place = (id) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity;

/** Stays on top while scrolling and marks the section on screen. sections: [{ id, label, count }] */
const SectionTabs = ({ sections }) => {
  const [active, setActive] = useState(sections[0].id);
  const ids = sections.map(({ id }) => id).join();

  useEffect(() => {
    const update = () => {
      const list = ids.split(",");
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const passed = list.filter((id) => place(id) < window.innerHeight * 0.4);
      setActive((atEnd && window.scrollY > 0 ? list.filter((id) => place(id) < window.innerHeight).at(-1) : passed.at(-1)) || list[0]);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [ids]);

  return (
    <nav
      aria-label="ផ្នែកនៃទំព័រ"
      className="sticky z-30 top-[calc(4rem+var(--bar))] md:top-[calc(5rem+var(--bar))] mt-4 md:mt-6 flex bg-white border border-slate-200 rounded-2xl px-2 md:px-4"
    >
      {sections.map(({ id, label, count }) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={active === id ? "true" : undefined}
          onClick={(event) => {
            event.preventDefault();
            document.getElementById(id).scrollIntoView({ behavior: "smooth" });
          }}
          className={`relative h-14 px-2 sm:px-5 max-sm:flex-1 inline-flex items-center justify-center gap-2 font-bold whitespace-nowrap max-sm:text-[15px] transition-colors outline-none focus-visible:bg-blue-50 ${
            active === id ? "text-blue-700" : "text-slate-600 hover:text-slate-900"
          }`}
        >
          {label}
          {count > 0 && <span className="min-w-6 h-6 px-1.5 grid place-items-center rounded-full bg-slate-100 text-sm text-slate-700">{count}</span>}
          {active === id && <span className="absolute inset-x-2 sm:inset-x-4 bottom-0 h-1 rounded-t-full bg-[#ffc629]" />}
        </a>
      ))}
    </nav>
  );
};

export default SectionTabs;
