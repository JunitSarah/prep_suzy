"use client";

import type { Concept, Topic } from "@/lib/api";
import { Bubble, BUBBLE_COLORS } from "@/components/Bubble";
import ConceptManager from "@/components/ConceptManager";
import { chip, field, linkButton } from "@/components/ui";

export const OWN_CONCEPTS = "own-concepts";

// Shorter names, so the tiles fit two across on a phone.
const SHORT_NAMES: Record<string, string> = {
  "programming-fundamentals": "Programming",
  oop: "OOP",
  dsa: "Data structures",
  networking: "Networks",
  "web-development": "Web dev",
  "software-engineering": "Software practices",
  "data-ml": "Data and ML",
};

type Props = {
  topics: Topic[];
  selected: string[];
  onToggle: (id: string) => void;
  max: number;
  query: string;
  onQueryChange: (query: string) => void;
  area: string | null;
  onAreaChange: (area: string | null) => void;
  // Null hides the person's own concepts, for example when only the resume is used.
  own: {
    concepts: Concept[];
    selected: string[];
    onToggle: (id: string) => void;
    onChange: (concepts: Concept[]) => void;
  } | null;
};

export default function TopicPicker(props: Props) {
  const { topics, selected, query, onQueryChange, area, onAreaChange, own } = props;
  const groups = topics.filter((t) => t.parent_id === null);
  const q = query.trim().toLowerCase();
  const openGroup = groups.find((g) => g.slug === area);
  const showOwn = !q && area === OWN_CONCEPTS && own !== null;

  function backToAreas() {
    onQueryChange("");
    onAreaChange(null);
  }

  let content;
  if (q) {
    const found = topics.filter((t) => t.parent_id !== null && t.name.toLowerCase().includes(q));
    content = (
      <>
        <AreaHeading title="Matching topics" onBack={backToAreas} />
        {found.length > 0 ? (
          <TopicChips {...props} shown={found} />
        ) : (
          <p className="text-muted">No topics match your search.</p>
        )}
      </>
    );
  } else if (showOwn) {
    content = (
      <>
        <AreaHeading title="My own concepts" onBack={backToAreas} />
        <ConceptManager {...own} max={props.max} />
      </>
    );
  } else if (openGroup) {
    content = (
      <>
        <AreaHeading title={openGroup.name} onBack={backToAreas} />
        <TopicChips {...props} shown={topics.filter((t) => t.parent_id === openGroup.id)} />
      </>
    );
  } else {
    content = (
      <div className="grid grid-cols-[repeat(auto-fit,minmax(150px,1fr))] gap-[9px]">
        {groups.map((g) => (
          <Tile
            key={g.id}
            name={SHORT_NAMES[g.slug] ?? g.name}
            color={BUBBLE_COLORS[g.category] ?? "var(--color-sky)"}
            count={topics.filter((t) => t.parent_id === g.id && selected.includes(t.id)).length}
            onOpen={() => onAreaChange(g.slug)}
          />
        ))}
        {own && (
          <Tile
            name="My own concepts"
            color="var(--color-ink)"
            count={own.selected.length}
            onOpen={() => onAreaChange(OWN_CONCEPTS)}
          />
        )}
      </div>
    );
  }

  return (
    <div>
      <input
        type="search"
        aria-label="Search topics"
        placeholder={`Search ${topics.length - groups.length} topics`}
        value={query}
        maxLength={50}
        onChange={(e) => onQueryChange(e.target.value)}
        className={`${field} mb-3.5`}
      />
      {content}
    </div>
  );
}

function AreaHeading({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="mb-2.5 flex flex-wrap items-center justify-between gap-x-4">
      <h2 className="font-display text-[23px] font-bold">{title}</h2>
      <button type="button" onClick={onBack} className={linkButton}>
        All areas
      </button>
    </div>
  );
}

function TopicChips({ shown, selected, onToggle, max }: Props & { shown: Topic[] }) {
  const full = selected.length >= max;
  return (
    <>
      <div className="flex flex-wrap gap-2.5">
        {shown.map((t) => {
          const on = selected.includes(t.id);
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={on}
              disabled={full && !on}
              title={t.notes ?? undefined}
              onClick={() => onToggle(t.id)}
              className={chip(on)}
            >
              {t.name}
            </button>
          );
        })}
      </div>
      {full && <p className="mt-3 text-base text-muted">You can pick up to {max} topics.</p>}
    </>
  );
}

function Tile({ name, color, count, onOpen }: { name: string; color: string; count: number; onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`flex min-h-[58px] items-center gap-2.5 rounded-2xl border-2 px-3 py-1.5 text-left text-base leading-tight font-semibold ${
        count > 0 ? "border-brand bg-tint" : "border-edge bg-white hover:border-ink"
      }`}
    >
      <Bubble color={color} />
      <span className="min-w-0 flex-1">{name}</span>
      {count > 0 && (
        <span className="font-bold text-[#2437b8]">
          {count}
          <span className="sr-only"> picked</span>
        </span>
      )}
    </button>
  );
}
