import type { ResumeStatus } from "@/lib/api";

const LABELS: Record<ResumeStatus, string> = {
  uploaded: "Queued",
  processing: "Reading resume...",
  needs_review: "Needs your review",
  completed: "Confirmed",
  failed: "Failed",
};

const COLORS: Record<ResumeStatus, string> = {
  uploaded: "bg-[#ecedf2] text-ink",
  processing: "bg-[#e2e7ff] text-[#2437b8]",
  needs_review: "bg-[#ffe9d3] text-[#8a3e00]",
  completed: "bg-[#d8f3ec] text-good",
  failed: "bg-[#fbdddd] text-[#9a1f1f]",
};

export default function StatusBadge({ status }: { status: ResumeStatus }) {
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-[15px] font-semibold whitespace-nowrap ${COLORS[status]}`}>
      {LABELS[status]}
    </span>
  );
}