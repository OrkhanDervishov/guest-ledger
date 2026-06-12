"use client";

import { ChangeEvent, useState } from "react";
import { Upload } from "lucide-react";
import { AdminLayout } from "@/components/admin-layout";
import { getContent, importDemoPayload, saveContent } from "@/lib/content-store";
import { Button, Card, Notice } from "@/components/ui";

export function AdminImport() {
  const [preview, setPreview] = useState<string>("");
  const [payload, setPayload] = useState<unknown>(null);
  const [notice, setNotice] = useState<{ tone: "good" | "error"; text: string } | null>(null);

  async function onFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      setPayload(json);
      setPreview(JSON.stringify(json, null, 2));
      setNotice({ tone: "good", text: "JSON parsed successfully. Review and import when ready." });
    } catch {
      setNotice({ tone: "error", text: "Invalid JSON file." });
      setPayload(null);
      setPreview("");
    }
  }

  function importPayload() {
    if (!payload) {
      setNotice({ tone: "error", text: "Upload a JSON file first." });
      return;
    }
    try {
      const next = importDemoPayload(getContent(), payload);
      saveContent(next);
      setNotice({ tone: "good", text: "Demo JSON imported. Games, NPCs, quests, prerequisites, and chains are now available." });
    } catch {
      setNotice({ tone: "error", text: "Import failed. Check the expected JSON shape." });
    }
  }

  return (
    <AdminLayout>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Demo Data Import</h1>
        <p className="mt-2 text-slate-600">Upload JSON in the shape {"{ \"game\": \"Metin2\", \"quests\": [...] }"} to create demo content from the UI.</p>
      </div>
      {notice && <div className="mb-4"><Notice tone={notice.tone}>{notice.text}</Notice></div>}
      <Card>
        <label className="block text-sm font-bold">
          JSON file
          <input type="file" accept="application/json,.json" onChange={onFile} className="mt-2 block w-full rounded-md border border-line bg-white px-3 py-2" />
        </label>
        <Button className="mt-4" onClick={importPayload}><Upload className="h-4 w-4" /> Import Content</Button>
      </Card>
      <Card className="mt-5">
        <h2 className="text-xl font-bold">Expected format</h2>
        <pre className="mt-3 overflow-x-auto rounded-md bg-slate-950 p-4 text-xs text-white">{`{
  "game": {
    "name": "Metin2",
    "description": "Imported game",
    "coverImage": "https://example.com/cover.jpg",
    "genre": "MMORPG",
    "releaseDate": "2004-03-01"
  },
  "npcs": [
    {
      "name": "Guard Captain",
      "mapName": "Yongan Village",
      "coordinatesX": 412,
      "coordinatesY": 238
    }
  ],
  "quests": [
    {
      "title": "Dragon Hunter",
      "shortDescription": "Track the dragon spawn.",
      "fullDescription": "Detailed quest text.",
      "levelRequirement": 18,
      "rewards": ["Dragon Scale Charm"],
      "context": "Story background.",
      "objectives": ["Defeat the dragon"],
      "requiredAmount": 1,
      "progressUnit": "Dragon Scale",
      "prerequisiteIds": ["goblin-threat"],
      "nextQuestIds": []
    }
  ]
}`}</pre>
      </Card>
      {preview && (
        <Card className="mt-5">
          <h2 className="text-xl font-bold">Preview</h2>
          <pre className="mt-3 max-h-96 overflow-auto rounded-md bg-panel p-4 text-xs">{preview}</pre>
        </Card>
      )}
    </AdminLayout>
  );
}
