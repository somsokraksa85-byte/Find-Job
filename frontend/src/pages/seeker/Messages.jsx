import React from "react";
import { Link } from "react-router-dom";
import TelegramMessenger from "@/components/messages/telegram/TelegramMessenger";
import { Button } from "@/components/ui/button";

const SeekerMessages = () => (
  <TelegramMessenger
    basePath="/seeker/messages"
    height="max-md:min-h-[calc(100dvh-8rem-var(--bar))] max-md:-mb-4 md:h-[calc(100dvh-5rem-var(--bar))] md:min-h-96"
    quickReplies={[
      "ជម្រាបសួរ ខ្ញុំចាប់អារម្មណ៍លើការងាររបស់ក្រុមហ៊ុនអ្នក។",
      "តើការងារនេះនៅទទួលបេក្ខជនទេ?",
      "តើខ្ញុំអាចមកសម្ភាសន៍នៅពេលណាបាន?",
      "អរគុណច្រើនសម្រាប់ព័ត៌មាន!",
    ]}
    partnerLabel="និយោជក"
    emptyText="បើកការងារណាមួយ រួចចុច «ផ្ញើសារទៅនិយោជក»"
    emptyAction={
      <Button asChild size="xl" className="mt-4">
        <Link to="/jobs">ស្វែងរកការងារ</Link>
      </Button>
    }
  />
);

export default SeekerMessages;
