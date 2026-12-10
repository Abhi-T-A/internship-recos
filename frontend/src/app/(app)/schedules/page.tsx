import { Suspense } from "react";
import { SchedulesView } from "@/features/schedules/SchedulesView";

export default function SchedulesPage() {
  return (
    <Suspense>
      <SchedulesView />
    </Suspense>
  );
}
