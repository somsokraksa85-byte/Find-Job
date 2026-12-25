import React from "react";
import Mascot from "./Mascot";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

/** mood: "sleepy" when there is nothing yet, "search" when a search found nothing */
const EmptyState = ({
  title = "មិនមានទិន្នន័យទេ",
  description = "មិនទាន់មានទិន្នន័យសម្រាប់បង្ហាញនៅពេលនេះទេ។",
  mood = "sleepy",
  actionText,
  onAction,
}) => (
  <Empty className="py-14">
    <EmptyHeader>
      <EmptyMedia>
        <Mascot mood={mood} className="w-28 h-28" />
      </EmptyMedia>
      <EmptyTitle className="text-lg font-bold">{title}</EmptyTitle>
      <EmptyDescription>{description}</EmptyDescription>
    </EmptyHeader>
    {actionText && onAction && (
      <EmptyContent>
        <Button size="xl" onClick={onAction}>
          {actionText}
        </Button>
      </EmptyContent>
    )}
  </Empty>
);

export default EmptyState;
