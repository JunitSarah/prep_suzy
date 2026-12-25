"use client";

import { card, field, label, secondaryButton } from "@/components/ui";

type Field = { key: string; label: string; multiline?: boolean };

type Props = {
  title: string;
  items: Record<string, string>[];
  fields: Field[];
  onChange: (items: Record<string, string>[]) => void;
  addLabel: string;
  max: number;
};

export default function FieldList({ title, items, fields, onChange, addLabel, max }: Props) {
  function update(index: number, key: string, value: string) {
    onChange(items.map((item, i) => (i === index ? { ...item, [key]: value } : item)));
  }

  function remove(index: number) {
    onChange(items.filter((_, i) => i !== index));
  }

  function add() {
    onChange([...items, Object.fromEntries(fields.map((f) => [f.key, ""]))]);
  }

  return (
    <section>
      <h2 className="sr-only">{title}</h2>

      {items.length === 0 && <p className="mb-4 text-muted">Nothing here yet.</p>}

      <div className="space-y-4">
        {items.map((item, i) => (
          <div key={i} className={`${card} flex flex-wrap items-end gap-3.5 px-5 py-4`}>
            {fields.map((f) => {
              const id = `${title}-${i}-${f.key}`;
              return (
                <div key={f.key} className={`min-w-0 ${f.multiline ? "flex-[1_1_100%]" : "flex-[1_1_180px]"}`}>
                  <label htmlFor={id} className={label}>
                    {f.label}
                  </label>
                  {f.multiline ? (
                    <textarea
                      id={id}
                      rows={3}
                      value={item[f.key] ?? ""}
                      onChange={(e) => update(i, f.key, e.target.value)}
                      className={`${field} block`}
                    />
                  ) : (
                    <input
                      id={id}
                      value={item[f.key] ?? ""}
                      onChange={(e) => update(i, f.key, e.target.value)}
                      className={field}
                    />
                  )}
                </div>
              );
            })}
            <button
              type="button"
              onClick={() => remove(i)}
              aria-label={`Remove ${item[fields[0].key] || "empty entry"}`}
              className="min-h-12 px-2 font-semibold text-bad hover:underline"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      {items.length < max && (
        <button type="button" onClick={add} className={`${secondaryButton} mt-5`}>
          {addLabel}
        </button>
      )}
    </section>
  );
}
