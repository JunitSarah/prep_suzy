"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, type Concept, type PreferencesOut, type Resume, type Topic, type User } from "@/lib/api";
import { TopicBadge, type BadgeKind } from "@/components/Bubble";
import InterviewScene from "@/components/InterviewScene";
import PageHeader from "@/components/PageHeader";
import { ErrorBox, Loading } from "@/components/States";
import { card, primaryButton, sectionTitle, wrap } from "@/components/ui";

type Data = {
  user: User;
  resumes: Resume[];
  prefs: PreferencesOut;
  topics: Topic[];
  concepts: Concept[];
  skillCount: number;
};

type Step = { title: string; detail: string; done: boolean; href: string };

const PATHS: { slug: string; kind: BadgeKind; text: string; link: string }[] = [
  {
    slug: "databases",
    kind: "technical",
    text: "SQL queries, joins, normalisation, indexing, transactions and NoSQL basics.",
    link: "Pick database topics",
  },
  {
    slug: "behavioural-hr",
    kind: "hr",
    text: "Teamwork, conflict, handling failure, career goals and telling your own story.",
    link: "Pick HR topics",
  },
  {
    slug: "project-discussion",
    kind: "project",
    text: "Why you chose the stack, the hardest problem you solved and what you would change.",
    link: "Pick project topics",
  },
];
const KIND_LABELS: Record<BadgeKind, string> = { technical: "Technical", hr: "HR", project: "Project" };

async function loadDashboard(): Promise<Data> {
  const [user, resumes, prefs, topics, concepts] = await Promise.all([
    api.getMe(),
    api.listResumes(),
    api.getPreferences(),
    api.listTopics(),
    api.listConcepts(),
  ]);
  const confirmed = resumes.filter((r) => r.status === "completed");
  const resume = confirmed.find((r) => r.id === prefs.resume_id) ?? confirmed[0];
  // The skill count is a nice extra, so the page still opens if it cannot be read.
  const skillCount = resume
    ? await api.getAnalysis(resume.id).then(
        (a) => a.skills.length,
        () => 0,
      )
    : 0;
  return { user, resumes, prefs, topics, concepts, skillCount };
}

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

function setupTitle({ prefs, topics, concepts }: Data): string {
  const names = [
    ...topics.filter((t) => prefs.topic_ids.includes(t.id)),
    ...concepts.filter((c) => prefs.concept_ids.includes(c.id)),
  ].map((x) => x.name);
  if (names.length === 0) return "Questions from your resume";
  if (names.length === 1) return names[0];
  return `${names[0]} and ${plural(names.length - 1, "more topic")}`;
}

function getSteps({ user, resumes, prefs }: Data): Step[] {
  const confirmed = resumes.find((r) => r.status === "completed");
  const waiting = resumes.find((r) => r.status === "needs_review");
  const steps: Step[] = [
    {
      title: "Fill in your profile",
      detail: "Target role and experience",
      done: Boolean(user.target_role && user.experience_level),
      href: "/profile",
    },
    {
      title: "Confirm a resume",
      detail: confirmed?.original_filename ?? "Upload it, check it, confirm it",
      done: Boolean(confirmed),
      href: !confirmed && waiting ? `/resume/${waiting.id}` : "/resume",
    },
    {
      title: "Save a practice setup",
      detail: prefs.is_saved ? plural(prefs.question_count, "question") : "It takes three short steps",
      done: prefs.is_saved,
      href: "/practice",
    },
  ];
  if (confirmed && waiting) {
    steps.push({
      title: "Review your other resume",
      detail: waiting.original_filename,
      done: false,
      href: `/resume/${waiting.id}`,
    });
  }
  return steps;
}

function Arrow() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0">
      <path
        d="M6 3l5 5-5 5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function StepMark({ done }: { done: boolean }) {
  return (
    <span
      className={`flex size-8 shrink-0 items-center justify-center rounded-full border-2 ${
        done ? "border-good bg-good text-white" : "border-[#9a9eab] bg-white"
      }`}
    >
      {done && (
        <svg width="16" height="16" viewBox="0 0 16 16" role="img" aria-label="Done">
          <path
            d="M3 8.5 6.5 12 13 4.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </span>
  );
}

function JumpBackIn({ data }: { data: Data }) {
  const { prefs } = data;
  const mode = prefs.answer_mode === "mcq" ? "multiple choice" : "typed answer";
  return (
    <section className="min-w-0 flex-[999_1_540px]">
      <h2 className={`${sectionTitle} mb-5`}>{prefs.is_saved ? "Jump back in" : "Start here"}</h2>
      <div className={`${card} overflow-hidden`}>
        <InterviewScene />
        <div className="p-6 sm:p-8 sm:text-center">
          <h3 className="font-display text-[27px] leading-tight font-bold sm:text-[34px]">
            {prefs.is_saved ? setupTitle(data) : "Set up your first practice"}
          </h3>
          <p className="mt-2 mb-6 text-muted">
            {prefs.is_saved
              ? `${plural(prefs.question_count, "question")}, ${mode}, ${prefs.difficulty}`
              : "Choose what you want to be asked about. It takes three short steps."}
          </p>
          <Link href="/practice" className={`${primaryButton} w-full`}>
            Open practice setup
          </Link>
        </div>
      </div>
    </section>
  );
}

function Steps({ steps }: { steps: Step[] }) {
  const next = steps.find((s) => !s.done);
  return (
    <>
      {/* Phones show only the next step, to keep the page short. */}
      {next && (
        <section className="w-full sm:hidden">
          <div className="mb-5 flex items-baseline justify-between gap-3">
            <h2 className={sectionTitle}>Next step</h2>
            <span className="text-base text-muted">
              {steps.filter((s) => s.done).length} of {steps.length} done
            </span>
          </div>
          <Link href={next.href} className={`${card} flex min-h-24 items-center gap-4 px-5 py-4`}>
            <span className="min-w-0 flex-1 text-lg font-semibold">{next.title}</span>
            <Arrow />
          </Link>
        </section>
      )}
      <section className="hidden min-w-0 flex-[1_1_340px] sm:block">
        <h2 className={`${sectionTitle} mb-5`}>Get interview ready</h2>
        <ol className={`${card} px-6 py-4`}>
          {steps.map((s) => (
            <li key={s.title}>
              <Link href={s.href} className="flex min-h-16 items-center gap-3.5">
                <StepMark done={s.done} />
                <span className="min-w-0">
                  <span className="block font-semibold">{s.title}</span>
                  <span className="block text-[15px] wrap-anywhere text-muted">{s.detail}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}

function TopicPaths({ topics }: { topics: Topic[] }) {
  const paths = PATHS.flatMap((p) => {
    const group = topics.find((t) => t.slug === p.slug);
    if (!group) return [];
    return [{ ...p, name: group.name, count: topics.filter((t) => t.parent_id === group.id).length }];
  });
  if (paths.length === 0) return null;

  return (
    <section className="bg-ink text-white">
      <div className={`${wrap} py-13 sm:py-[72px]`}>
        <h2 className="font-display text-[38px] leading-none font-bold tracking-tight sm:text-[72px]">
          Pick your topics
        </h2>
        <p className="mt-5 hidden max-w-[700px] text-xl text-soft sm:block">
          Choose what you want to be asked about. Mix technical basics with personal and project questions.
        </p>
        <ul className="mt-5 divide-y divide-rule sm:mt-12 sm:flex sm:flex-wrap sm:gap-x-11 sm:gap-y-12 sm:divide-y-0">
          {paths.map((p) => (
            <li key={p.slug} className="sm:min-w-0 sm:flex-[1_1_280px]">
              <Link
                href={`/practice?step=2&area=${p.slug}`}
                className="group flex min-h-[92px] items-center gap-4.5 sm:h-full sm:flex-col sm:items-start sm:gap-0"
              >
                <TopicBadge kind={p.kind} className="size-[54px] sm:size-32" />
                <span className="min-w-0 flex-1 sm:flex-none">
                  <span className="block font-display text-[21px] leading-tight font-semibold sm:mt-6 sm:text-[30px]">
                    {p.name}
                  </span>
                  <span className="mt-0.5 flex flex-wrap items-center gap-2.5 text-base text-soft sm:mt-3">
                    <span className="hidden sm:inline">{KIND_LABELS[p.kind]}</span>
                    <span className="sm:rounded-full sm:bg-[#ecedf2] sm:px-3 sm:py-0.5 sm:text-[15px] sm:font-semibold sm:text-ink">
                      {plural(p.count, "topic")}
                    </span>
                  </span>
                </span>
                <span className="hidden sm:mt-3.5 sm:mb-4 sm:block sm:text-soft">{p.text}</span>
                <span className="hidden font-semibold underline decoration-[#6a6e7c] underline-offset-[7px] group-hover:decoration-white sm:mt-auto sm:inline">
                  {p.link}
                </span>
                <span className="sm:hidden">
                  <Arrow />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function DashboardPage() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadDashboard()
      .then((d) => {
        if (!cancelled) setData(d);
      })
      .catch((e: Error) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!data) {
    return (
      <>
        <PageHeader title="Welcome back" />
        <div className={`${wrap} py-12`}>{error ? <ErrorBox message={error} /> : <Loading />}</div>
      </>
    );
  }

  const { user, prefs, skillCount } = data;
  const stats = [
    { value: skillCount, label: "Skills confirmed" },
    { value: prefs.topic_ids.length, label: "Topics picked" },
    { value: prefs.concept_ids.length, label: "Own concepts" },
  ];

  return (
    <>
      <PageHeader
        title={`Welcome back, ${user.display_name ?? "student"}`}
        description={
          <span className="hidden sm:inline">
            {user.target_role ? `Preparing for ${user.target_role}. ` : "Tell us which role you are preparing for. "}
            <Link href="/profile" className="font-semibold text-[#9fb0ff] underline underline-offset-4 hover:text-white">
              Edit profile
            </Link>
          </span>
        }
      >
        <dl className="hidden gap-x-13 sm:flex">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col-reverse">
              <dt className="mt-1.5 text-soft">{s.label}</dt>
              <dd className="font-display text-5xl leading-none font-bold">{s.value}</dd>
            </div>
          ))}
        </dl>
      </PageHeader>
      <div className={`${wrap} flex flex-wrap gap-x-9 gap-y-12 py-11 sm:py-14`}>
        <JumpBackIn data={data} />
        <Steps steps={getSteps(data)} />
      </div>
      <TopicPaths topics={data.topics} />
    </>
  );
}
