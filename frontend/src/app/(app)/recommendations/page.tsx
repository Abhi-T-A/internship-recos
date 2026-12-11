import { Suspense } from "react";
import { RecommendationsView } from "@/features/recommendations/RecommendationsView";

export default function RecommendationsPage() {
  return (
    <Suspense>
      <RecommendationsView />
    </Suspense>
  );
}
