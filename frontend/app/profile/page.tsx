
"use client";

import { useEffect, useState } from "react";
import { api, ApiError, type ProfileUpdate } from "@/lib/api";
import PageHeader from "@/components/PageHeader";
import { ErrorBox, Loading } from "@/components/States";
import { card, chip, field, label, primaryButton, wrap } from "@/components/ui";

const EDUCATION = [
  "High school",
  "Diploma",
  "Bachelor's",
  "Master's",
  "PhD",
  "Other",
];

const EXPERIENCE = [
  "Student",
  "Fresher",
  "1-3 years",
  "3-5 years",
  "5+ years",
];

// Form fields are always strings.
// The API may return null, but the UI should use empty strings.
type Form = {
  display_name: string;
  education_level: string;
  target_role: string;
  experience_level: string;
};

const empty: Form = {
  display_name: "",
  education_level: "",
  target_role: "",
  experience_level: "",
};

export default function ProfilePage() {
  const [form, setForm] = useState<Form>(empty);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const u = await api.getMe();

        if (!cancelled) {
          setForm({
            display_name: u.display_name ?? "",
            education_level: u.education_level ?? "",
            target_role: u.target_role ?? "",
            experience_level: u.experience_level ?? "",
          });
        }
      } catch (e) {
        if (!cancelled) {
          setError(
            e instanceof ApiError
              ? e.message
              : "Could not load your profile."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, []);

  function setField(name: keyof Form, value: string) {
    setForm((f) => ({ ...f, [name]: value }));
    setSaved(false);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setError(null);

    try {
      const payload: ProfileUpdate = {
        display_name: form.display_name.trim() || null,
        education_level: form.education_level || null,
        target_role: form.target_role.trim() || null,
        experience_level: form.experience_level || null,
      };

      await api.updateMe(payload);
      setSaved(true);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Could not save your profile."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Your profile"
        description="Your target role and experience help shape the questions you practise."
      />
      <div className={`${wrap} py-11 sm:py-13`}>
        {error && (
          <div className="mb-8">
            <ErrorBox message={error} />
          </div>
        )}
        {loading ? (
          <Loading />
        ) : (
          <form onSubmit={onSubmit} className={`${card} max-w-[760px] space-y-7 p-6 sm:p-8`}>
            <div className="flex flex-wrap gap-5">
              <div className="flex-[1_1_240px]">
                <label htmlFor="name" className={label}>
                  Display name
                </label>
                <input
                  id="name"
                  maxLength={100}
                  value={form.display_name}
                  onChange={(e) => setField("display_name", e.target.value)}
                  className={field}
                />
              </div>
              <div className="flex-[1_1_240px]">
                <label htmlFor="role" className={label}>
                  Target role
                </label>
                <input
                  id="role"
                  maxLength={100}
                  value={form.target_role}
                  onChange={(e) => setField("target_role", e.target.value)}
                  className={field}
                />
              </div>
            </div>

            <Choice
              legend="Education level"
              options={EDUCATION}
              value={form.education_level}
              onChange={(v) => setField("education_level", v)}
            />
            <Choice
              legend="Experience level"
              options={EXPERIENCE}
              value={form.experience_level}
              onChange={(v) => setField("experience_level", v)}
            />

            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <button type="submit" disabled={saving} className={primaryButton}>
                {saving ? "Saving..." : "Save profile"}
              </button>
              <span role="status" className="font-semibold text-good">
                {saved ? "Profile saved." : ""}
              </span>
            </div>
          </form>
        )}
      </div>
    </>
  );
}

type ChoiceProps = { legend: string; options: string[]; value: string; onChange: (value: string) => void };

// Pressing the selected option again clears it, because both levels are optional.
function Choice({ legend, options, value, onChange }: ChoiceProps) {
  return (
    <fieldset>
      <legend className={label}>{legend}</legend>
      <div className="mt-1 flex flex-wrap gap-2.5">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={value === o}
            onClick={() => onChange(value === o ? "" : o)}
            className={chip(value === o)}
          >
            {o}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
