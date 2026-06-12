import { QuestDetail } from "@/components/quest-detail";

export default function QuestDetailPage({ params }: { params: { id: string } }) {
  return <QuestDetail questId={params.id} />;
}
