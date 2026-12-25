"use client";

import { useState } from "react";
import { api, ApiError, type Concept } from "@/lib/api";
import { field, label, secondaryButton } from "@/components/ui";

type Props = {
  concepts: Concept[];
  selected: string[];
  onToggle: (id: string) => void;
  onChange: (concepts: Concept[]) => void;
  max: number;
};

export default function ConceptManager({ concepts, selected, onToggle, onChange, max }: Props) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const full = selected.length >= max;

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setBusy(true);
    setError(null);
    try {
      const created = await api.createConcept({ name: trimmed, description: description.trim() });
      onChange([...concepts, created]);
      if (!full) onToggle(created.id); // select it right away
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
      {concepts.length === 0 && <p className="mb-4 text-muted">Add something you want to practise.</p>}
      <ul className="mb-5 divide-y divide-line">
        {concepts.map((c) => {
          const on = selected.includes(c.id);
          return (
            <li key={c.id} className="flex items-center gap-3">
              <label className="flex min-h-13 min-w-0 flex-1 cursor-pointer items-center gap-3 py-2">
                <input
                  type="checkbox"
                  checked={on}
                  disabled={full && !on}
                  onChange={() => onToggle(c.id)}
                  className="size-5 shrink-0 accent-ink"
                />
                <span className="min-w-0 wrap-anywhere">
                  <span className="block font-semibold">{c.name}</span>
                  {c.description && <span className="block text-[15px] text-muted">{c.description}</span>}
                </span>
              </label>
              <button
                type="button"
                onClick={() => remove(c)}
                disabled={busy}
                aria-label={`Delete ${c.name}`}
                className="min-h-11 px-1 font-semibold text-bad hover:underline disabled:opacity-50"
              >
                Delete
              </button>
            </li>
          );
        })}
      </ul>
      {full && <p className="mb-4 text-base text-muted">You can pick up to {max} concepts.</p>}

      <form onSubmit={add} className="flex flex-wrap items-end gap-3">
        <div className="flex-[1_1_180px]">
          <label htmlFor="concept-name" className={label}>
            Concept name
          </label>
          <input
            id="concept-name"
            value={name}
            maxLength={100}
            onChange={(e) => setName(e.target.value)}
            className={field}
          />
        </div>
        <div className="flex-[2_1_220px]">
          <label htmlFor="concept-desc" className={label}>
            Short description (optional)
          </label>
          <input
            id="concept-desc"
            value={description}
            maxLength={500}
            onChange={(e) => setDescription(e.target.value)}
            className={field}
          />
        </div>
        <button type="submit" disabled={busy || !name.trim()} className={secondaryButton}>
          Add concept
        </button>
      </form>
      {error && (
        <p role="alert" className="mt-3 font-semibold text-bad">
          {error}
        </p>
      )}
    </div>
  );
}
