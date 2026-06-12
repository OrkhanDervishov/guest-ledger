import { QuestBrowser } from "@/components/quest-browser";
import { Suspense } from "react";

export default function QuestsPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">Loading quests...</div>}>
      <QuestBrowser />
    </Suspense>
  );
}
