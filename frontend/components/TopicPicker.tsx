"use client";

import type { Category, Topic } from "@/lib/api";

type Props = {
  topics: Topic[];
  category: Category;
  query: string;
  selected: string[];
  onToggle: (id: string) => void;
};

export default function TopicPicker({ topics, category, query, selected, onToggle }: Props) {
  const q = query.trim().toLowerCase();
  const visible = (t: Topic) =>
    (category === "mixed" || t.category === category) && (!q || t.name.toLowerCase().includes(q));

  const groups = topics.filter((t) => t.parent_id === null);
  const sections = groups
    .map((group) => ({ group, children: topics.filter((t) => t.parent_id === group.id && visible(t)) }))
    .filter((s) => s.children.length > 0);

  if (sections.length === 0) {
    return <p className="text-sm text-gray-500">No topics match your search.</p>;
  }

  return (
    <div className="max-h-96 space-y-4 overflow-y-auto rounded border bg-white p-3">
      {sections.map(({ group, children }) => (
        <fieldset key={group.id}>
          <legend className="mb-1 text-sm font-semibold">{group.name}</legend>
          <div className="grid gap-1 sm:grid-cols-2">
            {children.map((t) => (
              <label key={t.id} className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={selected.includes(t.id)}
                  onChange={() => onToggle(t.id)}
                  className="mt-1"
                />
                <span>
                  {t.name}
                  {t.notes && <span className="block text-xs text-gray-500">{t.notes}</span>}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
    </div>
  );
}