import React from "react";

/** Message under a control that is not a FormField */
const FieldError = ({ id, children }) =>
  children ? (
    <p id={`${id}-error`} className="text-sm text-destructive">
      {children}
    </p>
  ) : null;

export default FieldError;
