import React, { useRef, useState } from "react";

/** Where we are in a row of cards. For phones: bigger screens show the cards beside each other. */
export const Dots = ({ count, at, onGo, dark = false }) =>
  count > 1 && (
    <div className="sm:hidden flex justify-center mt-3">
      {Array.from({ length: count }, (_, index) => (
        <button
          key={index}
          type="button"
          aria-label={`កាតទី ${index + 1}`}
          aria-current={index === at ? "true" : undefined}
          onClick={() => onGo(index)}
          className="h-8 px-1 flex items-center cursor-pointer outline-none group"
        >
          <span
            className={`block h-2 rounded-full transition-all duration-300 group-focus-visible:ring-3 ${dark ? "group-focus-visible:ring-white" : "group-focus-visible:ring-blue-400"} ${
              index === at ? `w-6 ${dark ? "bg-[#ffc629]" : "bg-blue-600"}` : `w-2 ${dark ? "bg-white/30" : "bg-slate-300"}`
            }`}
          />
        </button>
      ))}
    </div>
  );

/** On phones one whole card at a time, to swipe. `className` is the grid for bigger screens. `children` are <li>. */
const SwipeRow = ({ className = "", dark, label, children }) => {
  const row = useRef(null);
  const [at, setAt] = useState(0);
  const count = React.Children.count(children);
  const step = () => row.current.scrollWidth / count;
  return (
    <>
      <ul
        ref={row}
        aria-label={label}
        onScroll={() => setAt(Math.min(count - 1, Math.round(row.current.scrollLeft / step())))}
        className={`grid gap-4 max-sm:grid-flow-col max-sm:auto-cols-[100%] max-sm:overflow-x-auto max-sm:snap-x max-sm:snap-mandatory max-sm:*:snap-center ${className}`}
      >
        {children}
      </ul>
      <Dots count={count} at={at} dark={dark} onGo={(index) => row.current.scrollTo({ left: index * step(), behavior: "smooth" })} />
    </>
  );
};

export default SwipeRow;
