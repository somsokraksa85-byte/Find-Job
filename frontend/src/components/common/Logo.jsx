import React from "react";

// variant "light" is for dark backgrounds. Files live in public/logo.
const Logo = ({ variant = "dark", symbolOnly = false, className = "h-9" }) => (
  <img
    src={`/logo/orkas-${symbolOnly ? "symbol" : "logo"}${variant === "light" ? "-light" : ""}.svg`}
    alt="Orkas"
    className={`${className} w-auto`}
  />
);

export default Logo;
