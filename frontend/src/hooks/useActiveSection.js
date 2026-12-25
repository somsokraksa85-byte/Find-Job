import { useEffect, useState } from "react";

const place = (id) => document.getElementById(id)?.getBoundingClientRect().top ?? Infinity;

/** The section on screen while scrolling. ids: the element ids in the order of the page, joined with a comma. line: how far down the screen a section counts as reached */
export const useActiveSection = (ids, line = 0.4) => {
  const [active, setActive] = useState(ids.split(",")[0]);
  useEffect(() => {
    const update = () => {
      const list = ids.split(",");
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      const passed = list.filter((id) => place(id) < window.innerHeight * line);
      setActive((atEnd && window.scrollY > 0 ? list.filter((id) => place(id) < window.innerHeight).at(-1) : passed.at(-1)) || list[0]);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [ids, line]);
  return active;
};
