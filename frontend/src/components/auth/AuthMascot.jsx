import React from "react";

const INK = "#1b1340";
const move = { transition: "transform 180ms ease-out" };

/**
 * The Orkas friend beside the account forms.
 * mood: "look" follows the text (look: -1 left to 1 right), "shy" closes the eyes for a password,
 * "peek" opens one eye when the password is visible, "party" when it worked.
 */
const AuthMascot = ({ mood = "look", look = 0, className = "" }) => (
  <svg viewBox="0 0 80 80" aria-hidden="true" className={`${mood === "party" ? "mascot-party" : ""} ${className}`}>
    <path d="M55 55 68 68" stroke={INK} strokeWidth="10" strokeLinecap="round" />
    <circle cx="35" cy="35" r="25" fill="#fff" stroke={INK} strokeWidth="8" />
    <g style={{ ...move, transform: `translateX(${look * 2.5}px)` }}>
      <circle cx="22.5" cy="41" r="3.6" fill="#ff9eb5" />
      <circle cx="47.5" cy="41" r="3.6" fill="#ff9eb5" />
      {[27, 43].map((x, index) => {
        const closed = mood === "shy" || (mood === "peek" && index === 0);
        if (mood === "party" || closed)
          return (
            <path
              key={x}
              d={closed ? `M${x - 3.5} 33c1.4 2.4 5.6 2.4 7 0` : `M${x - 3.5} 34c1.4-3.4 5.6-3.4 7 0`}
              fill="none"
              stroke={INK}
              strokeWidth="2.7"
              strokeLinecap="round"
            />
          );
        return (
          <g key={x} className="mascot-eyes">
            <circle cx={x} cy="33" r="3.6" fill={INK} />
            <circle cx={x + 1.3} cy="31.8" r="1.2" fill="#fff" />
          </g>
        );
      })}
      {mood === "party" ? (
        <path d="M28.5 40.5h13c0 9-13 9-13 0Z" fill={INK} />
      ) : (
        <path d={mood === "shy" ? "M32 42.5h6" : "M30 41.5c1.8 3.4 8.2 3.4 10 0"} fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
      )}
    </g>
  </svg>
);

export default AuthMascot;
