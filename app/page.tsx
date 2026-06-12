import { ArrowRight, ClipboardList, MapPin, Search } from "lucide-react";
import { baseGames, baseQuests } from "@/lib/data";
import { Card, LinkButton } from "@/components/ui";

export default function HomePage() {
  return (
    <div className="bg-panel">
      <section className="border-b border-line bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1fr_420px] lg:px-8">
          <div className="flex flex-col justify-center">
            <p className="text-sm font-semibold uppercase tracking-wide text-brand">Quest journal and knowledge base</p>
            <h1 className="mt-3 max-w-3xl text-4xl font-bold leading-tight text-ink sm:text-5xl">
              Track RPG quests, prerequisites, NPCs, and progress in one reliable ledger.
            </h1>
            <p className="mt-4 max-w-2xl text-lg text-slate-600">
              Built for players who want completed quest history, active objectives, quest chains, map coordinates, and manual progress tracking without AI.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <LinkButton href="/quests">
                Browse quests <ArrowRight className="h-4 w-4" />
              </LinkButton>
              <LinkButton href="/games" variant="secondary">
                Select a game
              </LinkButton>
            </div>
          </div>
          <div className="grid gap-3">
            <Card>
              <ClipboardList className="mb-3 h-6 w-6 text-brand" />
              <div className="text-3xl font-bold">{baseQuests.length}</div>
              <div className="text-sm text-slate-600">seeded quests with objectives, lore, rewards, and chains</div>
            </Card>
            <Card>
              <MapPin className="mb-3 h-6 w-6 text-brand" />
              <div className="text-3xl font-bold">NPC locations</div>
              <div className="text-sm text-slate-600">giver and finisher map names plus coordinates on every detailed quest page</div>
            </Card>
            <Card>
              <Search className="mb-3 h-6 w-6 text-brand" />
              <div className="text-3xl font-bold">{baseGames.length} games</div>
              <div className="text-sm text-slate-600">global search by quest, NPC, game, or map</div>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
