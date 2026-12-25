import React, { useEffect, useRef, useState } from "react";
import Logo from "../common/Logo";

// Loads three.js only when shown, and falls back to the flat logo without WebGL
const Hero3D = ({ className = "" }) => {
  const containerRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let stop;
    let cancelled = false;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    import("./orkasScene")
      .then(({ startOrkasScene }) => {
        if (cancelled || !containerRef.current) return;
        stop = startOrkasScene(containerRef.current, { animate: !reducedMotion });
      })
      .catch((error) => {
        console.warn("3D scene unavailable, showing the logo instead:", error);
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      stop?.();
    };
  }, []);

  return (
    <div className={`relative overflow-hidden ${className}`} aria-hidden="true">
      <div ref={containerRef} className="absolute inset-0 pointer-events-none" />
      {failed && (
        <div className="absolute inset-0 flex items-center justify-center">
          <Logo variant="light" symbolOnly className="h-1/2" />
        </div>
      )}
    </div>
  );
};

export default Hero3D;
