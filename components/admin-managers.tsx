"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Copy, Edit, Plus, Search, Trash2 } from "lucide-react";
import { AdminLayout } from "@/components/admin-layout";
import { getContent, saveContent, slugify, type ContentState } from "@/lib/content-store";
import type { Game, Npc, Quest } from "@/lib/types";
import { Button, Card, ConfirmDialog, Modal, Notice, Table, Td, Th } from "@/components/ui";

type NoticeState = { tone: "good" | "error"; text: string } | null;

export function AdminGames() {
  const [content, setContent] = useAdminContent();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Game | null>(null);
  const [confirm, setConfirm] = useState<Game | null>(null);
  const [notice, setNotice] = useState<NoticeState>(null);
  const games = content.games.filter((game) => [game.name, game.genre].join(" ").toLowerCase().includes(query.toLowerCase()));

  function saveGame(game: Game) {
    const duplicate = content.games.find((item) => item.id !== game.id && item.name.toLowerCase() === game.name.toLowerCase());
    if (duplicate) {
      setNotice({ tone: "error", text: "A game with this name already exists." });
      return;
    }
    const exists = content.games.some((item) => item.id === game.id);
    const next = { ...content, games: exists ? content.games.map((item) => item.id === game.id ? game : item) : [...content.games, game] };
    saveContent(next);
    setContent(next);
    setEditing(null);
    setNotice({ tone: "good", text: "Game saved." });
  }

  return (
    <AdminLayout>
      <AdminHeader title="Game Management" action="Add Game" onAdd={() => setEditing(blankGame())} query={query} setQuery={setQuery} />
      {notice && <div className="mb-4"><Notice tone={notice.tone}>{notice.text}</Notice></div>}
      <Table>
        <thead><tr><Th>Name</Th><Th>Genre</Th><Th>Release Date</Th><Th>Actions</Th></tr></thead>
        <tbody>
          {games.map((game) => (
            <tr key={game.id}>
              <Td><div className="font-bold">{game.name}</div><div className="text-slate-500">{game.description}</div></Td>
              <Td>{game.genre}</Td>
              <Td>{game.releaseDate}</Td>
              <Td><RowActions onEdit={() => setEditing(game)} onDelete={() => setConfirm(game)} /></Td>
            </tr>
          ))}
        </tbody>
      </Table>
      {editing && <GameModal game={editing} onClose={() => setEditing(null)} onSave={saveGame} />}
      {confirm && <ConfirmDialog message={`Delete ${confirm.name}? Related NPCs and quests will also be removed from demo content.`} onCancel={() => setConfirm(null)} onConfirm={() => {
        const npcIds = content.npcs.filter((npc) => npc.gameId === confirm.id).map((npc) => npc.id);
        const next = {
          games: content.games.filter((game) => game.id !== confirm.id),
          npcs: content.npcs.filter((npc) => npc.gameId !== confirm.id),
          quests: content.quests.filter((quest) => quest.gameId !== confirm.id && !npcIds.includes(quest.giverNpcId ?? "") && !npcIds.includes(quest.finisherNpcId ?? ""))
        };
        saveContent(next); setContent(next); setConfirm(null); setNotice({ tone: "good", text: "Game deleted." });
      }} />}
    </AdminLayout>
  );
}

export function AdminNpcs() {
  const [content, setContent] = useAdminContent();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Npc | null>(null);
  const [confirm, setConfirm] = useState<Npc | null>(null);
  const [notice, setNotice] = useState<NoticeState>(null);
  const npcs = content.npcs.filter((npc) => [npc.name, npc.mapName, npc.description].join(" ").toLowerCase().includes(query.toLowerCase()));

  function saveNpc(npc: Npc) {
    if (!Number.isFinite(npc.coordinatesX) || !Number.isFinite(npc.coordinatesY)) {
      setNotice({ tone: "error", text: "Coordinates must be valid numbers." });
      return;
    }
    const exists = content.npcs.some((item) => item.id === npc.id);
    const next = { ...content, npcs: exists ? content.npcs.map((item) => item.id === npc.id ? npc : item) : [...content.npcs, npc] };
    saveContent(next); setContent(next); setEditing(null); setNotice({ tone: "good", text: "NPC saved." });
  }

  return (
    <AdminLayout>
      <AdminHeader title="NPC Management" action="Add NPC" onAdd={() => setEditing(blankNpc(content.games[0]?.id ?? ""))} query={query} setQuery={setQuery} />
      {notice && <div className="mb-4"><Notice tone={notice.tone}>{notice.text}</Notice></div>}
      <Table>
        <thead><tr><Th>Name</Th><Th>Game</Th><Th>Map</Th><Th>Coordinates</Th><Th>Actions</Th></tr></thead>
        <tbody>
          {npcs.map((npc) => (
            <tr key={npc.id}>
              <Td><div className="font-bold">{npc.name}</div><div className="text-slate-500">{npc.description}</div></Td>
              <Td>{content.games.find((game) => game.id === npc.gameId)?.name}</Td>
              <Td>{npc.mapName}</Td>
              <Td>{npc.coordinatesX}, {npc.coordinatesY}</Td>
              <Td><RowActions onEdit={() => setEditing(npc)} onDelete={() => setConfirm(npc)} /></Td>
            </tr>
          ))}
        </tbody>
      </Table>
      {editing && <NpcModal npc={editing} content={content} onClose={() => setEditing(null)} onSave={saveNpc} />}
      {confirm && <ConfirmDialog message={`Delete ${confirm.name}? Quests using this NPC will keep empty giver/finisher references.`} onCancel={() => setConfirm(null)} onConfirm={() => {
        const next = {
          ...content,
          npcs: content.npcs.filter((npc) => npc.id !== confirm.id),
          quests: content.quests.map((quest) => ({
            ...quest,
            giverNpcId: quest.giverNpcId === confirm.id ? undefined : quest.giverNpcId,
            finisherNpcId: quest.finisherNpcId === confirm.id ? undefined : quest.finisherNpcId
          }))
        };
        saveContent(next); setContent(next); setConfirm(null); setNotice({ tone: "good", text: "NPC deleted." });
      }} />}
    </AdminLayout>
  );
}

export function AdminQuests() {
  const [content, setContent] = useAdminContent();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Quest | null>(null);
  const [confirm, setConfirm] = useState<Quest | null>(null);
  const [notice, setNotice] = useState<NoticeState>(null);
  const quests = content.quests.filter((quest) => [quest.title, quest.shortDescription].join(" ").toLowerCase().includes(query.toLowerCase()));

  function saveQuest(quest: Quest) {
    const duplicate = content.quests.find((item) => item.id !== quest.id && item.gameId === quest.gameId && item.title.toLowerCase() === quest.title.toLowerCase());
    if (duplicate) {
      setNotice({ tone: "error", text: "Duplicate quest name within the same game is not allowed." });
      return;
    }
    const exists = content.quests.some((item) => item.id === quest.id);
    const next = { ...content, quests: exists ? content.quests.map((item) => item.id === quest.id ? quest : item) : [...content.quests, quest] };
    saveContent(next); setContent(next); setEditing(null); setNotice({ tone: "good", text: quest.draft ? "Draft quest saved." : "Quest saved." });
  }

  function duplicateQuest(quest: Quest) {
    setEditing({ ...quest, id: `${quest.id}-copy-${Date.now()}`, title: `${quest.title} Copy`, draft: true });
  }

  return (
    <AdminLayout>
      <AdminHeader title="Quest List Management" action="Add Quest" onAdd={() => setEditing(blankQuest(content.games[0]?.id ?? ""))} query={query} setQuery={setQuery} />
      {notice && <div className="mb-4"><Notice tone={notice.tone}>{notice.text}</Notice></div>}
      <Table>
        <thead><tr><Th>Title</Th><Th>Game</Th><Th>Level</Th><Th>Giver NPC</Th><Th>Finisher NPC</Th><Th>Actions</Th></tr></thead>
        <tbody>
          {quests.map((quest) => (
            <tr key={quest.id}>
              <Td><div className="font-bold">{quest.title}</div>{quest.draft && <div className="text-warning">Draft</div>}</Td>
              <Td>{content.games.find((game) => game.id === quest.gameId)?.name}</Td>
              <Td>{quest.levelRequirement}</Td>
              <Td>{content.npcs.find((npc) => npc.id === quest.giverNpcId)?.name ?? "-"}</Td>
              <Td>{content.npcs.find((npc) => npc.id === quest.finisherNpcId)?.name ?? "-"}</Td>
              <Td>
                <div className="flex flex-wrap gap-2">
                  <Button variant="secondary" onClick={() => setEditing(quest)}><Edit className="h-4 w-4" /> Edit</Button>
                  <Button variant="secondary" onClick={() => duplicateQuest(quest)}><Copy className="h-4 w-4" /> Duplicate</Button>
                  <Button variant="secondary" onClick={() => setConfirm(quest)}><Trash2 className="h-4 w-4" /> Delete</Button>
                </div>
              </Td>
            </tr>
          ))}
        </tbody>
      </Table>
      {editing && <QuestModal quest={editing} content={content} onClose={() => setEditing(null)} onSave={saveQuest} />}
      {confirm && <ConfirmDialog message={`Delete ${confirm.title}?`} onCancel={() => setConfirm(null)} onConfirm={() => {
        const next = {
          ...content,
          quests: content.quests
            .filter((quest) => quest.id !== confirm.id)
            .map((quest) => ({
              ...quest,
              prerequisiteIds: quest.prerequisiteIds.filter((id) => id !== confirm.id),
              previousQuestIds: quest.previousQuestIds?.filter((id) => id !== confirm.id),
              nextQuestIds: quest.nextQuestIds.filter((id) => id !== confirm.id)
            }))
        };
        saveContent(next); setContent(next); setConfirm(null); setNotice({ tone: "good", text: "Quest deleted." });
      }} />}
    </AdminLayout>
  );
}

function useAdminContent() {
  const [content, setContent] = useState<ContentState>(() => ({ games: [], npcs: [], quests: [] }));
  useEffect(() => {
    const sync = () => setContent(getContent());
    sync();
    window.addEventListener("content-change", sync);
    return () => window.removeEventListener("content-change", sync);
  }, []);
  return [content, setContent] as const;
}

function AdminHeader({ title, action, onAdd, query, setQuery }: { title: string; action: string; onAdd: () => void; query: string; setQuery: (value: string) => void }) {
  return (
    <div className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-end">
      <div>
        <h1 className="text-3xl font-bold">{title}</h1>
        <p className="mt-2 text-slate-600">Search, create, edit, and delete demo content from the UI.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <div className="flex h-10 items-center rounded-md border border-line bg-white px-3">
          <Search className="mr-2 h-4 w-4 text-slate-400" />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search" className="outline-none" />
        </div>
        <Button onClick={onAdd}><Plus className="h-4 w-4" /> {action}</Button>
      </div>
    </div>
  );
}

function RowActions({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="secondary" onClick={onEdit}><Edit className="h-4 w-4" /> Edit</Button>
      <Button variant="secondary" onClick={onDelete}><Trash2 className="h-4 w-4" /> Delete</Button>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-sm font-bold">{label}<div className="mt-1">{children}</div></label>;
}

const inputClass = "h-10 w-full rounded-md border border-line px-3 font-normal";
const areaClass = "min-h-24 w-full rounded-md border border-line px-3 py-2 font-normal";

function GameModal({ game, onClose, onSave }: { game: Game; onClose: () => void; onSave: (game: Game) => void }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onSave({
      id: game.id || slugify(String(data.get("name"))),
      name: String(data.get("name")),
      description: String(data.get("description")),
      coverImage: String(data.get("coverImage")),
      genre: String(data.get("genre")),
      releaseDate: String(data.get("releaseDate"))
    });
  }
  return <Modal title="Game form" onClose={onClose}><form onSubmit={submit} className="grid gap-4"><Field label="Name"><input required name="name" defaultValue={game.name} className={inputClass} /></Field><Field label="Description"><textarea required name="description" defaultValue={game.description} className={areaClass} /></Field><Field label="Cover image URL"><input name="coverImage" defaultValue={game.coverImage} className={inputClass} /></Field><div className="grid gap-4 md:grid-cols-2"><Field label="Genre"><input required name="genre" defaultValue={game.genre} className={inputClass} /></Field><Field label="Release date"><input required type="date" name="releaseDate" defaultValue={game.releaseDate} className={inputClass} /></Field></div><Button type="submit">Save Game</Button></form></Modal>;
}

function NpcModal({ npc, content, onClose, onSave }: { npc: Npc; content: ContentState; onClose: () => void; onSave: (npc: Npc) => void }) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    onSave({ id: npc.id || slugify(String(data.get("name"))), gameId: String(data.get("gameId")), name: String(data.get("name")), description: String(data.get("description")), image: String(data.get("image")), mapName: String(data.get("mapName")), coordinatesX: Number(data.get("coordinatesX")), coordinatesY: Number(data.get("coordinatesY")) });
  }
  return <Modal title="NPC form" onClose={onClose}><form onSubmit={submit} className="grid gap-4"><Field label="Game"><select required name="gameId" defaultValue={npc.gameId} className={inputClass}>{content.games.map((game) => <option key={game.id} value={game.id}>{game.name}</option>)}</select></Field><Field label="Name"><input required name="name" defaultValue={npc.name} className={inputClass} /></Field><Field label="Description"><textarea required name="description" defaultValue={npc.description} className={areaClass} /></Field><Field label="Image URL"><input name="image" defaultValue={npc.image} className={inputClass} /></Field><div className="grid gap-4 md:grid-cols-3"><Field label="Map name"><input required name="mapName" defaultValue={npc.mapName} className={inputClass} /></Field><Field label="Coordinate X"><input required type="number" step="0.01" name="coordinatesX" defaultValue={npc.coordinatesX} className={inputClass} /></Field><Field label="Coordinate Y"><input required type="number" step="0.01" name="coordinatesY" defaultValue={npc.coordinatesY} className={inputClass} /></Field></div><Button type="submit">Save NPC</Button></form></Modal>;
}

function QuestModal({ quest, content, onClose, onSave }: { quest: Quest; content: ContentState; onClose: () => void; onSave: (quest: Quest) => void }) {
  const [selectedGameId, setSelectedGameId] = useState(quest.gameId);
  const gameNpcs = useMemo(() => content.npcs.filter((npc) => npc.gameId === selectedGameId), [content.npcs, selectedGameId]);
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const gameId = String(data.get("gameId"));
    onSave({
      id: quest.id || slugify(`${gameId}-${String(data.get("title"))}`),
      gameId,
      title: String(data.get("title")),
      shortDescription: String(data.get("shortDescription")),
      fullDescription: String(data.get("fullDescription")),
      levelRequirement: Number(data.get("levelRequirement")),
      rewards: splitLines(String(data.get("rewards"))),
      context: String(data.get("context")),
      purpose: String(data.get("purpose")),
      notes: String(data.get("notes")),
      objectives: splitLines(String(data.get("objectives"))),
      requiredAmount: Number(data.get("requiredAmount") || 0),
      progressUnit: String(data.get("progressUnit")),
      giverNpcId: String(data.get("giverNpcId")) || undefined,
      finisherNpcId: String(data.get("finisherNpcId")) || undefined,
      prerequisiteIds: data.getAll("prerequisiteIds").map(String),
      previousQuestIds: data.getAll("previousQuestIds").map(String),
      nextQuestIds: data.getAll("nextQuestIds").map(String),
      draft: Boolean(data.get("draft"))
    });
  }
  const questOptions = content.quests.filter((item) => item.id !== quest.id);
  return (
    <Modal title="Quest form" onClose={onClose}>
      <form onSubmit={submit} className="grid gap-5">
        <Card><h3 className="mb-3 font-bold">Basic Information</h3><div className="grid gap-4 md:grid-cols-2"><Field label="Title"><input required name="title" defaultValue={quest.title} className={inputClass} /></Field><Field label="Game"><select required name="gameId" value={selectedGameId} onChange={(event) => setSelectedGameId(event.target.value)} className={inputClass}>{content.games.map((game) => <option key={game.id} value={game.id}>{game.name}</option>)}</select></Field><Field label="Short description"><input required name="shortDescription" defaultValue={quest.shortDescription} className={inputClass} /></Field><Field label="Level requirement"><input required type="number" min="1" name="levelRequirement" defaultValue={quest.levelRequirement} className={inputClass} /></Field></div><Field label="Full description"><textarea required name="fullDescription" defaultValue={quest.fullDescription} className={areaClass} /></Field><Field label="Rewards, one per line"><textarea name="rewards" defaultValue={quest.rewards.join("\n")} className={areaClass} /></Field></Card>
        <Card><h3 className="mb-3 font-bold">Story Context</h3><Field label="Lore/background"><textarea required name="context" defaultValue={quest.context} className={areaClass} /></Field><div className="grid gap-4 md:grid-cols-2"><Field label="Quest purpose"><input name="purpose" defaultValue={quest.purpose} className={inputClass} /></Field><Field label="Notes"><input name="notes" defaultValue={quest.notes} className={inputClass} /></Field></div></Card>
        <Card><h3 className="mb-3 font-bold">Quest Giver and Finisher</h3><div className="grid gap-4 md:grid-cols-2"><Field label="Giver NPC"><select name="giverNpcId" defaultValue={quest.giverNpcId} className={inputClass}><option value="">None</option>{gameNpcs.map((npc) => <option key={npc.id} value={npc.id}>{npc.name}</option>)}</select></Field><Field label="Finisher NPC"><select name="finisherNpcId" defaultValue={quest.finisherNpcId} className={inputClass}><option value="">None</option>{gameNpcs.map((npc) => <option key={npc.id} value={npc.id}>{npc.name}</option>)}</select></Field></div></Card>
        <Card><h3 className="mb-3 font-bold">Objectives and Progress Definition</h3><Field label="Objectives, one per line"><textarea name="objectives" defaultValue={quest.objectives.join("\n")} className={areaClass} /></Field><div className="grid gap-4 md:grid-cols-2"><Field label="Required"><input type="number" min="0" name="requiredAmount" defaultValue={quest.requiredAmount ?? 0} className={inputClass} /></Field><Field label="Unit"><input name="progressUnit" defaultValue={quest.progressUnit} placeholder="Wolf Pelts" className={inputClass} /></Field></div></Card>
        <Card><h3 className="mb-3 font-bold">Prerequisites and Quest Chain</h3><div className="grid gap-4 md:grid-cols-3"><MultiSelect label="Prerequisites" name="prerequisiteIds" options={questOptions} selected={quest.prerequisiteIds} /><MultiSelect label="Previous quests" name="previousQuestIds" options={questOptions} selected={quest.previousQuestIds ?? []} /><MultiSelect label="Next quests" name="nextQuestIds" options={questOptions} selected={quest.nextQuestIds} /></div><label className="mt-4 flex items-center gap-2 text-sm font-bold"><input type="checkbox" name="draft" defaultChecked={quest.draft} /> Draft quest</label></Card>
        <Button type="submit">Save Quest</Button>
      </form>
    </Modal>
  );
}

function MultiSelect({ label, name, options, selected }: { label: string; name: string; options: Quest[]; selected: string[] }) {
  return <Field label={label}><select multiple name={name} defaultValue={selected} className="min-h-40 w-full rounded-md border border-line px-3 py-2 font-normal">{options.map((quest) => <option key={quest.id} value={quest.id}>{quest.title}</option>)}</select></Field>;
}

function splitLines(value: string) {
  return value.split(/\r?\n|,/).map((item) => item.trim()).filter(Boolean);
}

function blankGame(): Game {
  return { id: `game-${Date.now()}`, name: "", description: "", coverImage: "", genre: "RPG", releaseDate: new Date().toISOString().slice(0, 10) };
}

function blankNpc(gameId: string): Npc {
  return { id: `npc-${Date.now()}`, gameId, name: "", description: "", image: "", mapName: "", coordinatesX: 0, coordinatesY: 0 };
}

function blankQuest(gameId: string): Quest {
  return { id: `quest-${Date.now()}`, gameId, title: "", shortDescription: "", fullDescription: "", levelRequirement: 1, rewards: [], context: "", purpose: "", notes: "", objectives: [], requiredAmount: 0, progressUnit: "", prerequisiteIds: [], previousQuestIds: [], nextQuestIds: [], draft: true };
}
