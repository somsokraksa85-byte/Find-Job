import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

/** Label + input + error message. type="textarea" and type="password" are supported. onVisible hears when a password is shown. */
const FormField = ({ label, name, type = "text", error, optional, onVisible, ...props }) => {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const shared = {
    id: name,
    name,
    "aria-invalid": Boolean(error),
    "aria-describedby": error ? `${name}-error` : undefined,
    ...props,
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={name}>
        {label}
        {optional && <span className="font-normal text-muted-foreground">(មិនបង្ខំ)</span>}
      </Label>
      {type === "textarea" ? (
        <Textarea {...shared} className="min-h-32 px-4 py-3" />
      ) : (
        <div className="relative">
          <Input
            {...shared}
            type={isPassword && visible ? "text" : type}
            className={`h-12 px-4 ${isPassword ? "pr-12" : ""}`}
          />
          {isPassword && (
            <button
              type="button"
              onClick={() => {
                setVisible(!visible);
                onVisible?.(!visible);
              }}
              aria-label={visible ? "លាក់ពាក្យសម្ងាត់" : "បង្ហាញពាក្យសម្ងាត់"}
              className="absolute inset-y-0 right-0 px-4 text-muted-foreground hover:text-foreground"
            >
              {visible ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          )}
        </div>
      )}
      {error && (
        <p id={`${name}-error`} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
};

export default FormField;
