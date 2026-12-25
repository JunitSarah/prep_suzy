"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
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
import PageHeader from "@/components/PageHeader";
import { ErrorBox, Loading, Warning } from "@/components/States";
import TopicPicker from "@/components/TopicPicker";
import { card, chip, field, label, linkButton, primaryButton, secondaryButton, wrap } from "@/components/ui";

// The server accepts at most this many topics, and this many concepts.
const MAX_PICKS = 20;
const LAST_STEP = 3;

const SOURCES: { value: Source; label: string; text: string; summary: string }[] = [
  { value: "resume", label: "My resume", text: "Skills and projects you confirmed", summary: "My resume" },
  { value: "custom", label: "Topics I pick", text: "Only what you choose next", summary: "Topics I pick" },
  { value: "both", label: "Both", text: "A mix of the two", summary: "Resume and topics" },
];
const DIFFICULTIES: { value: Difficulty; label: string }[] = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
  { value: "mixed", label: "Mixed" },
];
const MODES: { value: AnswerMode; label: string }[] = [
  { value: "mcq", label: "Multiple choice" },
  { value: "text", label: "Typed answer" },
];
const STYLES: { value: QuestionStyle; label: string }[] = [
  { value: "mixed", label: "Mixed" },
  { value: "conceptual", label: "Conceptual" },
  { value: "scenario", label: "Scenario-based" },
  { value: "project_deep_dive", label: "Project deep-dive" },
  { value: "behavioural", label: "Behavioural" },
];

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

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

// The setup no longer asks for a category, so it follows from the picked topics.
function categoryOf(topicIds: string[], topics: Topic[]): Category {
  const found = new Set(topics.filter((t) => topicIds.includes(t.id)).map((t) => t.category));
  return found.size === 1 ? ([...found][0] as Category) : "mixed";
}

function sourceProblem(p: Preferences, resumes: Resume[]): string | null {
  if (p.source === "custom" || p.resume_id) return null;
  return resumes.length ? "Choose a resume." : "Upload and confirm a resume first, or pick topics instead.";
}

function topicProblem(p: Preferences): string | null {
  if (p.source === "custom" && p.topic_ids.length === 0 && p.concept_ids.length === 0) {
    return "Select at least one topic or custom concept.";
  }
  return null;
}

function PracticeSetup() {
  const router = useRouter();
  const params = useSearchParams();

  const [topics, setTopics] = useState<Topic[]>([]);
  const [concepts, setConcepts] = useState<Concept[]>([]);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [prefs, setPrefs] = useState<Preferences | null>(null);
  // What the server holds, or null while nothing has been saved yet.
  const [savedPrefs, setSavedPrefs] = useState<Preferences | null>(null);
  const [skills, setSkills] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
        setSavedPrefs(p.is_saved ? toPrefs(p) : null);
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

  if (loading || !prefs) {
    return (
      <PracticeFrame>
        {loading ? <Loading /> : <ErrorBox message={error ?? "Could not load the practice setup."} />}
      </PracticeFrame>
    );
  }

  const current = prefs;
  const done = params.get("step") === "done" && savedPrefs !== null;
  const step = Math.min(LAST_STEP, Math.max(1, Number.parseInt(params.get("step") ?? "1", 10) || 1));
  const area = params.get("area");
  const conceptCount = current.source === "resume" ? 0 : current.concept_ids.length;
  const picks =
    plural(current.topic_ids.length, "topic") +
    (current.source === "resume" ? "" : `, ${plural(conceptCount, "own concept")}`);

  // Each step has its own address, so the browser's Back button works between them.
  function goTo(next: number | "done", nextArea?: string | null) {
    setError(null);
    setQuery("");
    router.push(`/practice?step=${next}${nextArea ? `&area=${encodeURIComponent(nextArea)}` : ""}`);
  }

  function change(patch: Partial<Preferences>) {
    setPrefs((p) => (p ? { ...p, ...patch } : p));
    setError(null);
  }

  function toggle(key: "topic_ids" | "concept_ids" | "excluded_skills", id: string) {
    setPrefs((p) => (p ? { ...p, [key]: toggleIn(p[key], id) } : p));
    setError(null);
  }

  function changeSource(source: Source) {
    const needsResume = source !== "custom";
    change({
      source,
      resume_id: needsResume ? (current.resume_id ?? resumes[0]?.id ?? null) : null,
      excluded_skills: needsResume ? current.excluded_skills : [],
    });
  }

  function onConceptsChange(list: Concept[]) {
    setConcepts(list);
    setPrefs((p) =>
      p ? { ...p, concept_ids: p.concept_ids.filter((id) => list.some((c) => c.id === id)) } : p,
    );
  }

  async function onNext() {
    const problem = (step !== 2 && sourceProblem(current, resumes)) || (step !== 1 && topicProblem(current));
    if (problem) {
      setError(problem);
      return;
    }
    if (step < LAST_STEP) {
      goTo(step + 1);
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const saved = toPrefs(
        await api.savePreferences({
          ...current,
          category: categoryOf(current.topic_ids, topics),
          concept_ids: current.source === "resume" ? [] : current.concept_ids,
        }),
      );
      setPrefs(saved);
      setSavedPrefs(saved);
      goTo("done");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Could not save your setup.");
    } finally {
      setSaving(false);
    }
  }

  function restoreLastSetup() {
    setPrefs(savedPrefs);
    goTo("done");
  }

  const summary = (
    <Summary
      rows={[
        { label: "Questions from", value: SOURCES.find((s) => s.value === current.source)?.summary ?? "", step: 1 },
        { label: "Topics", value: picks, step: 2 },
        {
          label: "Session",
          value: [
            plural(current.question_count, "question"),
            DIFFICULTIES.find((d) => d.value === current.difficulty)?.label.toLowerCase(),
            MODES.find((m) => m.value === current.answer_mode)?.label.toLowerCase(),
          ].join(", "),
          step: 3,
        },
      ]}
      onEdit={goTo}
    />
  );

  if (done) {
    return (
      <PracticeFrame title="Setup saved" description="It will be here next time you practise.">
        <div className="max-w-[760px]">
          {summary}
          <p className="mt-6 text-muted">Practice questions are built in Phase 4. They will use this setup.</p>
        </div>
      </PracticeFrame>
    );
  }

  const heading = {
    1: { title: "What should we ask about?", description: "Pick one. You can change it any time." },
    2: { title: "Which topics?", description: `${picks} picked` },
    3: { title: "How should it run?", description: "Keep these, or change what you like." },
  }[step as 1 | 2 | 3];

  return (
    <PracticeFrame {...heading} step={step}>
      <div className="flex flex-wrap items-start gap-x-12 gap-y-10">
        <div className="min-w-0 flex-[999_1_300px]">
          {step === 1 && (
            <SourceStep
              prefs={current}
              resumes={resumes}
              skills={resumeId && usesResume ? skills : []}
              onSource={changeSource}
              onResume={(id) => change({ resume_id: id, excluded_skills: [] })}
              onToggleSkill={(name) => toggle("excluded_skills", name)}
            />
          )}
          {step === 2 && (
            <TopicPicker
              topics={topics}
              selected={current.topic_ids}
              onToggle={(id) => toggle("topic_ids", id)}
              max={MAX_PICKS}
              query={query}
              onQueryChange={setQuery}
              area={area}
              onAreaChange={(a) => goTo(2, a)}
              own={
                current.source === "resume"
                  ? null
                  : {
                      concepts,
                      selected: current.concept_ids,
                      onToggle: (id) => toggle("concept_ids", id),
                      onChange: onConceptsChange,
                    }
              }
            />
          )}
          {step === 3 && <SessionStep prefs={current} onChange={change} />}

          {error && (
            <p role="alert" className="mt-4 font-semibold text-bad">
              {error}
            </p>
          )}
          <div className="mt-6 flex gap-3">
            {step > 1 && (
              <button type="button" onClick={() => goTo(step - 1)} className={secondaryButton}>
                Back
              </button>
            )}
            <button
              type="button"
              onClick={onNext}
              disabled={saving}
              className={`${primaryButton} max-w-[440px] flex-1`}
            >
              {step < LAST_STEP ? "Continue" : saving ? "Saving..." : "Save setup"}
            </button>
          </div>
          {step === 1 && savedPrefs && (
            <button type="button" onClick={restoreLastSetup} className={`${linkButton} mt-2`}>
              Use my last setup instead
            </button>
          )}
        </div>
        <aside className="hidden min-w-0 flex-[1_1_300px] lg:block">{summary}</aside>
      </div>
    </PracticeFrame>
  );
}

type FrameProps = { title?: string; description?: string; step?: number; children: React.ReactNode };

function PracticeFrame({ title = "Practice setup", description, step, children }: FrameProps) {
  return (
    <>
      <PageHeader
        size="compact"
        title={title}
        description={description}
        before={
          step && (
            <div className="mb-3.5 flex items-center gap-3.5">
              <div aria-hidden="true" className="flex max-w-[300px] flex-1 gap-[7px]">
                {[1, 2, 3].map((n) => (
                  <div key={n} className={`h-2 flex-1 rounded-full ${n <= step ? "bg-tangerine" : "bg-[#3a3d49]"}`} />
                ))}
              </div>
              <span className="text-base text-soft">
                Step {step} of {LAST_STEP}
              </span>
            </div>
          )
        }
      />
      <div className={`${wrap} py-6 sm:py-8`}>{children}</div>
    </>
  );
}

type SummaryProps = { rows: { label: string; value: string; step: number }[]; onEdit: (step: number) => void };

function Summary({ rows, onEdit }: SummaryProps) {
  return (
    <div className={`${card} px-5.5 pt-5 pb-3`}>
      <h2 className="mb-3 font-display text-[23px] font-bold">Your setup</h2>
      {rows.map((r) => (
        <div key={r.label} className="flex items-center gap-3.5 border-t border-line py-3">
          <div className="min-w-0 flex-1">
            <div className="text-[15px] text-muted">{r.label}</div>
            <div className="font-semibold">{r.value}</div>
          </div>
          <button
            type="button"
            onClick={() => onEdit(r.step)}
            aria-label={`Edit ${r.label.toLowerCase()}`}
            className={linkButton}
          >
            Edit
          </button>
        </div>
      ))}
    </div>
  );
}

type SourceStepProps = {
  prefs: Preferences;
  resumes: Resume[];
  skills: string[];
  onSource: (source: Source) => void;
  onResume: (id: string | null) => void;
  onToggleSkill: (name: string) => void;
};

function SourceStep({ prefs, resumes, skills, onSource, onResume, onToggleSkill }: SourceStepProps) {
  const [showSkills, setShowSkills] = useState(false);
  const included = skills.filter((s) => !prefs.excluded_skills.includes(s)).length;

  return (
    <>
      <div className="space-y-3">
        {SOURCES.map((s) => {
          const on = prefs.source === s.value;
          return (
            <button
              key={s.value}
              type="button"
              aria-pressed={on}
              onClick={() => onSource(s.value)}
              className={`block w-full rounded-[20px] border-2 border-b-[6px] px-[18px] py-2.5 text-left text-base ${
                on ? "border-brand bg-tint" : "border-line bg-white hover:border-edge"
              }`}
            >
              <span className="block font-display text-[21px] leading-snug font-semibold">{s.label}</span>
              <span className="text-[#4a4e5a]">{s.text}</span>
            </button>
          );
        })}
      </div>

      {prefs.source !== "custom" && (
        <div className="mt-5">
          {resumes.length === 0 ? (
            <Warning>
              You have no confirmed resume yet.{" "}
              <Link href="/resume" className="font-semibold underline underline-offset-4">
                Upload and confirm one
              </Link>
              , or pick topics instead.
            </Warning>
          ) : (
            <>
              <label htmlFor="resume" className={label}>
                Resume
              </label>
              <select
                id="resume"
                value={prefs.resume_id ?? ""}
                onChange={(e) => onResume(e.target.value || null)}
                className={field}
              >
                <option value="">Select...</option>
                {resumes.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.original_filename}
                  </option>
                ))}
              </select>
              {skills.length > 0 && (
                <>
                  <div className="mt-1 flex items-center justify-between gap-3">
                    <span className="text-base text-muted">
                      {included} of {skills.length} skills included
                    </span>
                    <button
                      type="button"
                      aria-expanded={showSkills}
                      onClick={() => setShowSkills(!showSkills)}
                      className={linkButton}
                    >
                      {showSkills ? "Done" : "Change"}
                    </button>
                  </div>
                  {showSkills && (
                    <div role="group" aria-label="Skills to include" className="mt-2 flex flex-wrap gap-2.5">
                      {skills.map((s) => {
                        const on = !prefs.excluded_skills.includes(s);
                        return (
                          <button
                            key={s}
                            type="button"
                            aria-pressed={on}
                            onClick={() => onToggleSkill(s)}
                            className={chip(on)}
                          >
                            {s}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      )}
    </>
  );
}

type SessionStepProps = { prefs: Preferences; onChange: (patch: Partial<Preferences>) => void };

function SessionStep({ prefs, onChange }: SessionStepProps) {
  const round =
    "size-[50px] rounded-full border-2 border-edge bg-white text-2xl leading-none font-semibold hover:border-ink disabled:opacity-40";
  return (
    <div className="space-y-6">
      <div role="group" aria-label="Number of questions" className="flex max-w-[440px] items-center justify-between">
        <span className="font-semibold">Questions</span>
        <span className="flex items-center gap-3.5">
          <button
            type="button"
            aria-label="Fewer questions"
            disabled={prefs.question_count <= 1}
            onClick={() => onChange({ question_count: prefs.question_count - 1 })}
            className={round}
          >
            -
          </button>
          <output className="min-w-[42px] text-center font-display text-[34px] leading-none font-bold">
            {prefs.question_count}
          </output>
          <button
            type="button"
            aria-label="More questions"
            disabled={prefs.question_count >= 15}
            onClick={() => onChange({ question_count: prefs.question_count + 1 })}
            className={round}
          >
            +
          </button>
        </span>
      </div>

      <Options
        legend="Difficulty"
        options={DIFFICULTIES}
        value={prefs.difficulty}
        onChange={(difficulty) => onChange({ difficulty })}
      />
      <Options
        legend="How you answer"
        options={MODES}
        value={prefs.answer_mode}
        onChange={(answer_mode) => onChange({ answer_mode })}
      />

      <div className="max-w-[440px]">
        <label htmlFor="style" className={label}>
          Question style
        </label>
        <select
          id="style"
          value={prefs.question_style}
          onChange={(e) => onChange({ question_style: e.target.value as QuestionStyle })}
          className={field}
        >
          {STYLES.map((s) => (
            <option key={s.value} value={s.value}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

type OptionsProps<T extends string> = {
  legend: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

function Options<T extends string>({ legend, options, value, onChange }: OptionsProps<T>) {
  return (
    <fieldset>
      <legend className={label}>{legend}</legend>
      <div className="mt-1 flex flex-wrap gap-2.5">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            aria-pressed={value === o.value}
            onClick={() => onChange(o.value)}
            className={chip(value === o.value)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function PracticeSetupPage() {
  return (
    <Suspense
      fallback={
        <PracticeFrame>
          <Loading />
        </PracticeFrame>
      }
    >
      <PracticeSetup />
    </Suspense>
  );
}
