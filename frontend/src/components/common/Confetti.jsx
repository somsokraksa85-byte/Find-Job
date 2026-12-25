import React from "react";
import { motion, useReducedMotion } from "motion/react";

const COLORS = ["#ffc629", "#6450bd", "#ff7a99", "#2dd4bf", "#38bdf8"];
const PIECES = Array.from({ length: 36 }, (_, index) => {
  const angle = (index / 36) * Math.PI * 2;
  const distance = 110 + ((index * 37) % 90);
  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance * 0.7 - 60,
    rotate: (index * 97) % 540,
    color: COLORS[index % COLORS.length],
    round: index % 3 === 0,
  };
});

/** Flies out once, from the top middle of a dialog */
const Confetti = () => {
  if (useReducedMotion()) return null;
  return (
    <div aria-hidden="true" className="absolute left-1/2 top-28 pointer-events-none">
      {PIECES.map((piece, index) => (
        <motion.span
          key={index}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
          animate={{
            x: piece.x,
            y: [0, piece.y, piece.y + 170],
            rotate: piece.rotate,
            opacity: [1, 1, 0],
            scale: 1,
          }}
          transition={{ duration: 1.9, delay: 0.15, times: [0, 0.35, 1], ease: "easeOut" }}
          className={`absolute w-2.5 ${piece.round ? "h-2.5 rounded-full" : "h-4 rounded-sm"}`}
          style={{ backgroundColor: piece.color }}
        />
      ))}
    </div>
  );
};

export default Confetti;
