import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";

// Intercept and suppress extension / devtools profiler errors (e.g. web-vitals / reportAllChanges)
if (typeof window !== "undefined") {
  const isTargetError = (str) =>
    str && (str.includes("startTime") || str.includes("reportAllChanges"));

  const originalOnError = window.onerror;
  window.onerror = function (msg, url, lineNo, columnNo, error) {
    const combined = `${msg || ""} ${url || ""} ${error?.stack || ""} ${error?.message || ""}`;
    if (isTargetError(combined)) {
      return true;
    }
    if (originalOnError) {
      return originalOnError.apply(this, arguments);
    }
  };

  window.addEventListener(
    "error",
    (event) => {
      const combined = `${event?.message || ""} ${event?.filename || ""} ${event?.error?.message || ""} ${event?.error?.stack || ""}`;
      if (isTargetError(combined)) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return true;
      }
    },
    true,
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
