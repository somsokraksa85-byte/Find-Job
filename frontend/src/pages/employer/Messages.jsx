import React from "react";
import { Link } from "react-router-dom";
import TelegramMessenger from "@/components/messages/telegram/TelegramMessenger";
import { Button } from "@/components/ui/button";

const EmployerMessages = () => (
  <TelegramMessenger
    basePath="/employer/messages"
    employer
    height="max-md:min-h-[calc(100dvh-8rem-1px)] md:h-[calc(100dvh-4.5rem-1px)] md:min-h-96"
    quickReplies={[
      "ជម្រាបសួរ! អរគុណដែលបានដាក់ពាក្យមកក្រុមហ៊ុនយើង។",
      "តើអ្នកអាចមកសម្ភាសន៍នៅសប្តាហ៍នេះបានទេ?",
      "សូមផ្ញើ CV ថ្មីរបស់អ្នកមកយើងផង។",
      "អរគុណ! យើងនឹងទាក់ទងអ្នកវិញឆាប់ៗ។",
    ]}
    partnerLabel="បេក្ខជន"
    emptyText="បេក្ខជនអាចផ្ញើសារមកអ្នក ឬអ្នកអាចផ្ញើទៅគេពីទំព័របេក្ខជន"
    emptyAction={
      <Button asChild size="xl" className="mt-4">
        <Link to="/employer/applications">មើលបេក្ខជន</Link>
      </Button>
    }
  />
);

export default EmployerMessages;
