import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

const ErrorState = ({
  message = "មានបញ្ហាមិនប្រក្រតីបានកើតឡើង",
  description = "សូមពិនិត្យអ៊ីនធឺណិត រួចព្យាយាមម្តងទៀត។",
  onRetry,
}) => (
  <div role="alert" className="min-h-[50vh] flex flex-col items-center justify-center text-center p-6">
    <AlertCircle className="w-12 h-12 text-rose-500 mb-4" />
    <h2 className="text-lg font-bold text-slate-900">{message}</h2>
    <p className="text-sm text-slate-500 mt-1">{description}</p>
    {onRetry && (
      <Button size="xl" variant="outline" onClick={onRetry} className="mt-5">
        <RefreshCw /> ព្យាយាមម្តងទៀត
      </Button>
    )}
  </div>
);

export default ErrorState;
