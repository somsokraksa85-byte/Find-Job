import React from "react";

const INK = "#1b1340";

/**
 * The Orkas magnifier as a little character. It blinks.
 * mood: "happy" (default), "sleepy" (nothing here yet), "search" (looks around), "party" (jumps for joy)
 */
const Mascot = ({ mood = "happy", className = "" }) => (
  <svg viewBox="0 0 80 80" aria-hidden="true" className={`mascot mascot-${mood} ${className}`}>
    <path className="mascot-arm" d="M55 55 68 68" stroke={mood === "happy" ? INK : "#ffc629"} strokeWidth="10" strokeLinecap="round" />
    <circle cx="35" cy="35" r="25" fill="#fff" stroke={INK} strokeWidth="8" />
    <circle cx="22.5" cy="41" r="3.6" fill="#ff9eb5" />
    <circle cx="47.5" cy="41" r="3.6" fill="#ff9eb5" />

    {mood === "sleepy" && (
      <>
        <g fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round">
          <path d="M23.5 33c1.4 2.4 5.6 2.4 7 0M39.5 33c1.4 2.4 5.6 2.4 7 0" />
        </g>
        <circle cx="35" cy="43.5" r="2.4" fill={INK} />
        <g className="mascot-zzz" fill="none" stroke="#8674d2" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M60 18h6l-6 7h6" />
          <path d="M70 5h7l-7 8h7" />
        </g>
      </>
    )}

    {mood === "party" && (
      <>
        <g fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round">
          <path d="M23.5 34c1.4-3.4 5.6-3.4 7 0M39.5 34c1.4-3.4 5.6-3.4 7 0" />
        </g>
        <path d="M28.5 40.5h13c0 9-13 9-13 0Z" fill={INK} />
        <path d="M32 45.2c1.8-1.6 4.2-1.6 6 0-1.6 2.4-4.4 2.4-6 0Z" fill="#ff7a99" />
      </>
    )}

    {(mood === "happy" || mood === "search") && (
      <>
        <g className="mascot-eyes" fill={INK}>
          <circle cx="27" cy="33" r="3.6" />
          <circle cx="43" cy="33" r="3.6" />
          <circle cx="28.3" cy="31.8" r="1.2" fill="#fff" />
          <circle cx="44.3" cy="31.8" r="1.2" fill="#fff" />
        </g>
        {mood === "happy" ? (
          <path d="M30 41.5c1.8 3.4 8.2 3.4 10 0" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
        ) : (
          <circle cx="35" cy="43" r="2.6" fill={INK} />
        )}
      </>
    )}
  </svg>
);

export default Mascot;
