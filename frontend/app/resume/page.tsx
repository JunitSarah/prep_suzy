"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, ApiError, type Resume, type ResumeStatus } from "@/lib/api";
import PageHeader from "@/components/PageHeader";
import { Empty, ErrorBox, Loading } from "@/components/States";
import StatusBadge from "@/components/StatusBadge";
import { card, primaryButton, secondaryButton, sectionTitle, wrap } from "@/components/ui";

const MAX_MB = 5;

const FILE_COLORS: Record<ResumeStatus, string> = {
  uploaded: "#ecedf2",
  processing: "#e2e7ff",
  needs_review: "#ffe9d3",
  completed: "#d8f3ec",
  failed: "#fbdddd",
};

function FileIcon({ status }: { status: ResumeStatus }) {
  return (
    <svg width="44" height="52" viewBox="0 0 44 52" aria-hidden="true" className="shrink-0">
      <g stroke="var(--color-ink)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 2h24l12 12v36H4Z" fill={FILE_COLORS[status]} />
        <path d="M28 2v12h12M12 25h20M12 33h20M12 41h12" fill="none" />
      </g>
    </svg>
  );
}

function UploadPicture() {
  return (
    <svg width="150" height="130" viewBox="0 0 150 130" aria-hidden="true">
      <g stroke="var(--color-ink)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M30 8h56l24 24v90H30Z" fill="#fff" />
        <path d="M86 8v24h24" fill="#c9d2ff" />
        <path d="M44 50h44M44 66h30" fill="none" />
        <path
          d="M84 66h46a8 8 0 0 1 8 8v28a8 8 0 0 1-8 8h-28l-14 14v-14h-4a8 8 0 0 1-8-8V74a8 8 0 0 1 8-8Z"
          fill="var(--color-tangerine)"
        />
        <path d="M107 100V77M97 86l10-10 10 10" fill="none" />
      </g>
    </svg>
  );
}

export default function ResumePage() {
  const router = useRouter();
  const [resumes, setResumes] = useState<Resume[] | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .listResumes()
      .then(setResumes)
      .catch((e: Error) => setError(e.message));
  }, []);

  async function onUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;

    const ext = file.name.toLowerCase().split(".").pop();
    if (ext !== "pdf" && ext !== "docx") {
      setError("Only PDF and DOCX files are accepted.");
      return;
    }
    if (file.size > MAX_MB * 1024 * 1024) {
      setError(`The maximum file size is ${MAX_MB} MB.`);
      return;
    }

    setUploading(true);
    setError(null);
    try {
      const resume = await api.uploadResume(file);
      router.push(`/resume/${resume.id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Upload failed.");
      setUploading(false);
    }
  }

  return (
    <>
      <PageHeader
        title="Your resumes"
        description="Upload a resume, check what we found in it, then confirm it. Confirmed resumes can be used for practice questions."
      />
      <div className={`${wrap} py-11 sm:py-13`}>
        {error && (
          <div className="mb-8">
            <ErrorBox message={error} />
          </div>
        )}
        <div className="flex flex-wrap gap-x-9 gap-y-11">
          <section className="min-w-0 flex-[1_1_320px]">
            <h2 className={`${sectionTitle} mb-5`}>Add a resume</h2>
            <form onSubmit={onUpload} className={`${card} overflow-hidden`}>
              <div className="flex justify-center bg-tint py-8">
                <UploadPicture />
              </div>
              <div className="p-6">
                <label htmlFor="resume-file" className="mb-2 block font-semibold">
                  PDF or DOCX, up to {MAX_MB} MB
                </label>
                <input
                  id="resume-file"
                  type="file"
                  accept=".pdf,.docx"
                  onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                  className="mb-5 block w-full text-base file:mr-3 file:min-h-11 file:cursor-pointer file:rounded-full file:border-2 file:border-solid file:border-edge file:bg-white file:px-4 file:font-semibold"
                />
                <button type="submit" disabled={!file || uploading} className={`${primaryButton} w-full`}>
                  {uploading ? "Uploading..." : "Upload resume"}
                </button>
              </div>
            </form>
          </section>

          <section className="min-w-0 flex-[999_1_560px]">
            <h2 className={`${sectionTitle} mb-5`}>Uploaded</h2>
            {resumes === null && !error && <Loading />}
            {resumes?.length === 0 && <Empty message="No resumes yet. Add your first one." />}
            <ul className="space-y-4">
              {resumes?.map((r) => (
                <li key={r.id} className={`${card} flex flex-wrap items-center gap-x-5 gap-y-3.5 px-6 py-5`}>
                  <FileIcon status={r.status} />
                  <div className="min-w-0 flex-[1_1_200px]">
                    <div className="text-[19px] font-semibold wrap-anywhere">{r.original_filename}</div>
                    <div className="text-base text-muted">
                      Uploaded{" "}
                      {new Date(r.created_at).toLocaleDateString(undefined, {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </div>
                  </div>
                  <StatusBadge status={r.status} />
                  <Link
                    href={`/resume/${r.id}`}
                    aria-label={`${r.status === "needs_review" ? "Review" : "Open"} ${r.original_filename}`}
                    className={`${secondaryButton} min-h-12 px-5.5`}
                  >
                    {r.status === "needs_review" ? "Review" : "Open"}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </>
  );
}
