import { Suspense } from "react";
import { SearchView } from "@/features/search/SearchView";

export default function SearchPage() {
  return (
    <Suspense>
      <SearchView />
    </Suspense>
  );
}
