import React from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

const SubmitButton = ({ busy, disabled, children }) => (
  <div className="flex justify-end">
    <Button type="submit" size="xl" disabled={busy || disabled} className="w-full sm:w-auto">
      {busy && <Loader2 className="animate-spin" />}
      {children}
    </Button>
  </div>
);

export default SubmitButton;
