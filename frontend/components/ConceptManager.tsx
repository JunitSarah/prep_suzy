"use client";

import { useState } from "react";
import { api, ApiError, type Concept } from "@/lib/api";

type Props = {
  concepts: Concept[];
  selected: string[];
  onToggle: (id: string) => void;
  onChange: (concepts: Concept[]) => void;
};

export default function ConceptManager({ concepts, selected, onToggle, onChange }: Props) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setBusy(true);
    setError(null);
    try {
      const created = await api.createConcept({ name: trimmed, description: description.trim() });
      onChange([...concepts, created]);
      onToggle(created.id); // select it right away
      setName("");
      setDescription("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not add the concept.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(concept: Concept) {
    if (!window.confirm(`Delete "${concept.name}"?`)) return;
    setBusy(true);
    setError(null);
    try {
      await api.deleteConcept(concept.id);
      onChange(concepts.filter((c) => c.id !== concept.id));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not delete the concept.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {concepts.length === 0 && (
        <p className="mb-2 text-sm text-gray-500">No custom concepts yet. Add something you want to practise.</p>
      )}
      <ul className="mb-3 space-y-1">
        {concepts.map((c) => (
          <li key={c.id} className="flex items-start justify-between gap-2 rounded border bg-white p-2 text-sm">
            <label className="flex items-start gap-2">
              <input
                type="checkbox"
                checked={selected.includes(c.id)}
                onChange={() => onToggle(c.id)}
                className="mt-1"
              />
              <span>
                {c.name}
                {c.description && <span className="block text-xs text-gray-500">{c.description}</span>}
              </span>
            </label>
            <button
              type="button"
              onClick={() => remove(c)}
              disabled={busy}
              className="text-red-700 hover:underline disabled:opacity-50"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>

      <div className="grid gap-2 sm:grid-cols-2">
        <div>
          <label htmlFor="concept-name" className="mb-1 block text-xs font-medium text-gray-600">
            Concept name
          </label>
          <input
            id="concept-name"
            value={name}
            maxLength={100}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded border p-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="concept-desc" className="mb-1 block text-xs font-medium text-gray-600">
            Short description (optional)
          </label>
          <input
            id="concept-desc"
            value={description}
            maxLength={500}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded border p-2 text-sm"
          />
        </div>
      </div>
      <button
        type="button"
        onClick={add}
        disabled={busy || !name.trim()}
        className="mt-2 rounded border bg-white px-3 py-1 text-sm hover:bg-gray-100 disabled:opacity-50"
      >
        Add concept
      </button>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}