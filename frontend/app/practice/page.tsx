"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  api,
  ApiError,
  type AnswerMode,
  type Category,
  type Concept,
  type Difficulty,
  type Preferences,
  type PreferencesOut,
  type QuestionStyle,
  type Resume,
  type Source,
  type Topic,
} from "@/lib/api";
import ConceptManager from "@/components/ConceptManager";
import TopicPicker from "@/components/TopicPicker";
import { ErrorBox, Loading } from "@/components/States";

function toPrefs(p: PreferencesOut): Preferences {
  return {
    source: p.source,
    category: p.category,
    resume_id: p.resume_id,
    topic_ids: p.topic_ids,
    concept_ids: p.concept_ids,
    excluded_skills: p.excluded_skills,
    difficulty: p.difficulty,
    question_style: p.question_style,
    question_count: p.question_count,
    answer_mode: p.answer_mode,
  };
}

function toggleIn(list: string[], id: string): string[] {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

const STYLES: { value: QuestionStyle; label: string }[] = [
  { value: "mixed", label: "Mixed" },
  { value: "conceptual", label: "Conceptual" },
  { value: "scenario", label: "Scenario-based" },
  { value: "project_deep_dive", label: "Project deep-dive" },
  { value: "behavioural", label: "Behavioural" },
];

export default function PracticeSetupPage() {
  const [topics, setTopics] = useState<Topic[]>([]);
  const [concepts, setConcepts] = useState<Concept[]>([]);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [prefs, setPrefs] = useState<Preferences | null>(null);
  const [skills, setSkills] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [t, c, p, r] = await Promise.all([
          api.listTopics(),
          api.listConcepts(),
          api.getPreferences(),
          api.listResumes(),
        ]);
        setTopics(t);
        setConcepts(c);
        setResumes(r.filter((x) => x.status === "completed"));
        setPrefs(toPrefs(p));
      } catch (e) {
        setError(e instanceof ApiError ? e.message : "Could not load the practice setup.");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const resumeId = prefs?.resume_id ?? null;
  const usesResume = prefs !== null && prefs.source !== "custom";

  useEffect(() => {
    if (!resumeId || !usesResume) return;
    let cancelled = false;
    api
      .getAnalysis(resumeId)
      .then((a) => {
        if (!cancelled) setSkills(a.skills.map((s) => s.name));
      })
      .catch(() => {
        if (!cancelled) setSkills([]);
      });
    return () => {
      cancelled = true;
    };
  }, [resumeId, usesResume]);

  if (loading) return <Loading />;
  if (!prefs) return <ErrorBox message={error ?? "Could not load the practice setup."} />;

  const current = prefs;
  const shownSkills = resumeId && usesResume ? skills : [];

  function update<K extends keyof Preferences>(key: K, value: Preferences[K]) {
    setPrefs((p) => (p ? { ...p, [key]: value } : p));
    setNotice(null);
  }

  function changeSource(source: Source) {
    setPrefs((p) => {
      if (!p) return p;
      const needsResume = source !== "custom";
      return {
        ...p,
        source,
        resume_id: needsResume ? (p.resume_id ?? resumes[0]?.id ?? null) : null,
        excluded_skills: needsResume ? p.excluded_skills : [],
      };
    });
    setNotice(null);
  }

  function toggleField(key: "topic_ids" | "concept_ids" | "excluded_skills", id: string) {
    setPrefs((p) => (p ? { ...p, [key]: toggleIn(p[key], id) } : p));
    setNotice(null);
  }

  function onConceptsChange(list: Concept[]) {
    setConcepts(list);
    setPrefs((p) =>
      p ? { ...p, concept_ids: p.concept_ids.filter((id) => list.some((c) => c.id === id)) } : p,
    );
  }

  function validate(p: Preferences): string | null {
    if (p.source !== "custom" && !p.resume_id) {
      return resumes.length
        ? "Choose a resume."
        : "Upload and confirm a resume first, or switch to custom topics.";
    }
    if (p.source === "custom" && p.topic_ids.length === 0 && p.concept_ids.length === 0) {
      return "Select at least one topic or custom concept.";
    }
    return null;
  }

  async function onSave() {
    const problem = validate(current);
    if (problem) {
      setError(problem);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      setPrefs(toPrefs(await api.savePreferences(current)));
      setNotice("Setup saved. Question generation arrives in Phase 4.");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not save your setup.");
    } finally {
      setSaving(false);
    }
  }

  const sourceOptions: { value: Source; label: string }[] = [
    { value: "resume", label: "My resume" },
    { value: "custom", label: "Topics and concepts I pick" },
    { value: "both", label: "Both" },
  ];

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Practice setup</h1>
      {error && <ErrorBox message={error} />}
      {notice && (
        <p role="status" className="mb-4 rounded border border-green-300 bg-green-50 p-3 text-green-800">
          {notice}
        </p>
      )}

      <section className="mb-6">
        <fieldset>
          <legend className="mb-2 text-lg font-semibold">Where should questions come from?</legend>
          <div className="space-y-1">
            {sourceOptions.map((o) => (
              <label key={o.value} className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="source"
                  checked={current.source === o.value}
                  onChange={() => changeSource(o.value)}
                />
                {o.label}
              </label>
            ))}
          </div>
        </fieldset>
      </section>

      {usesResume && (
        <section className="mb-6">
          <h2 className="mb-2 text-lg font-semibold">Resume</h2>
          {resumes.length === 0 ? (
            <p className="rounded border border-yellow-300 bg-yellow-50 p-3 text-sm text-yellow-900">
              You have no confirmed resume yet.{" "}
              <Link href="/resume" className="underline">
                Upload and confirm one
              </Link>
              , or choose custom topics.
            </p>
          ) : (
            <>
              <label htmlFor="resume" className="mb-1 block text-sm font-medium">
                Which resume?
              </label>
              <select
                id="resume"
                value={current.resume_id ?? ""}
                onChange={(e) => {
                  update("resume_id", e.target.value || null);
                  update("excluded_skills", []);
                }}
                className="mb-3 w-full rounded border bg-white p-2"
              >
                <option value="">Select...</option>
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.original_filename}
                  </option>
                ))}
              </select>

              {shownSkills.length > 0 && (
                <fieldset>
                  <legend className="mb-1 text-sm font-medium">
                    Skills to include (untick any you do not want to be asked about)
                  </legend>
                  <div className="flex flex-wrap gap-x-4 gap-y-1">
                    {shownSkills.map((s) => (
                      <label key={s} className="flex items-center gap-1 text-sm">
                        <input
                          type="checkbox"
                          checked={!current.excluded_skills.includes(s)}
                          onChange={() => toggleField("excluded_skills", s)}
                        />
                        {s}
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}
            </>
          )}
        </section>
      )}

      <section className="mb-6">
        <h2 className="mb-2 text-lg font-semibold">Category</h2>
        <select
          aria-label="Category"
          value={current.category}
          onChange={(e) => update("category", e.target.value as Category)}
          className="w-full rounded border bg-white p-2"
        >
          <option value="mixed">All categories</option>
          <option value="technical">Technical</option>
          <option value="hr">HR and behavioural</option>
          <option value="project">Project discussion</option>
        </select>
      </section>

      <section className="mb-6">
        <h2 className="mb-2 text-lg font-semibold">
          Topics{" "}
          <span className="text-sm font-normal text-gray-500">({current.topic_ids.length} selected)</span>
        </h2>
        <div className="mb-2 flex gap-2">
          <input
            aria-label="Search topics"
            placeholder="Search topics..."
            value={query}
            maxLength={50}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded border p-2 text-sm"
          />
          <button
            type="button"
            onClick={() => update("topic_ids", [])}
            className="rounded border bg-white px-3 text-sm hover:bg-gray-100"
          >
            Clear
          </button>
        </div>
        <TopicPicker
          topics={topics}
          category={current.category}
          query={query}
          selected={current.topic_ids}
          onToggle={(id) => toggleField("topic_ids", id)}
        />
      </section>

      {current.source !== "resume" && (
        <section className="mb-6">
          <h2 className="mb-2 text-lg font-semibold">My own concepts</h2>
          <ConceptManager
            concepts={concepts}
            selected={current.concept_ids}
            onToggle={(id) => toggleField("concept_ids", id)}
            onChange={onConceptsChange}
          />
        </section>
      )}

      <section className="mb-6 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="difficulty" className="mb-1 block text-sm font-medium">
            Difficulty
          </label>
          <select
            id="difficulty"
            value={current.difficulty}
            onChange={(e) => update("difficulty", e.target.value as Difficulty)}
            className="w-full rounded border bg-white p-2"
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
            <option value="mixed">Mixed</option>
          </select>
          <p className="mt-1 text-xs text-gray-500">Difficulty is approximate. It guides the questions but is not a guarantee.</p>
        </div>

        <div>
          <label htmlFor="style" className="mb-1 block text-sm font-medium">
            Question style
          </label>
          <select
            id="style"
            value={current.question_style}
            onChange={(e) => update("question_style", e.target.value as QuestionStyle)}
            className="w-full rounded border bg-white p-2"
          >
            {STYLES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="count" className="mb-1 block text-sm font-medium">
            Number of questions (1 to 15)
          </label>
          <input
            id="count"
            type="number"
            min={1}
            max={15}
            value={current.question_count}
            onChange={(e) => {
              const n = Math.round(Number(e.target.value));
              update("question_count", Number.isFinite(n) ? Math.min(15, Math.max(1, n)) : 5);
            }}
            className="w-full rounded border bg-white p-2"
          />
        </div>

        <div>
          <label htmlFor="mode" className="mb-1 block text-sm font-medium">
            Answer mode
          </label>
          <select
            id="mode"
            value={current.answer_mode}
            onChange={(e) => update("answer_mode", e.target.value as AnswerMode)}
            className="w-full rounded border bg-white p-2"
          >
            <option value="mcq">Multiple choice</option>
            <option value="text">Typed answer</option>
          </select>
          <p className="mt-1 text-xs text-gray-500">Recorded voice answers arrive in a later phase.</p>
        </div>
      </section>

      <div className="flex flex-wrap gap-3 border-t pt-4">
        <button
          onClick={onSave}
          disabled={saving}
          className="rounded bg-black px-4 py-2 text-white disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save setup"}
        </button>
        <button disabled className="rounded border bg-white px-4 py-2 opacity-50" title="Available in Phase 4">
          Generate questions (Phase 4)
        </button>
      </div>
    </div>
  );
}