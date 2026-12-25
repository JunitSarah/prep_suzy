// Decorative picture on the dashboard: two chairs, a table and two speech bubbles.
export default function InterviewScene() {
  return (
    <svg
      viewBox="0 0 720 260"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      className="block h-[190px] w-full bg-tint sm:h-[260px]"
    >
      <path d="M0 90 210 176H720V260H0Z" fill="#dde3ff" />
      <path d="M720 70 520 176H0V260H720Z" fill="#c9d2ff" />
      <rect y="226" width="720" height="34" fill="#aebbff" />
      <g fill="var(--color-ink)">
        <path d="M196 134h12v52h50v12h-50v28h-12Z" />
        <rect x="246" y="198" width="12" height="28" />
        <path d="M524 134h-12v52h-50v12h50v28h12Z" />
        <rect x="462" y="198" width="12" height="28" />
        <rect x="302" y="168" width="116" height="12" rx="3" />
        <rect x="354" y="180" width="12" height="46" />
      </g>
      <rect x="326" y="150" width="46" height="18" rx="3" fill="#fff" />
      <rect x="332" y="156" width="26" height="5" fill="#5b73ff" />
      <path
        d="M232 34h112a14 14 0 0 1 14 14v52a14 14 0 0 1-14 14h-86l-26 22v-22a14 14 0 0 1-14-14V48a14 14 0 0 1 14-14Z"
        fill="var(--color-brand)"
      />
      <rect x="240" y="54" width="92" height="9" rx="4" fill="#fff" />
      <rect x="240" y="74" width="60" height="9" rx="4" fill="#aebbff" />
      <path
        d="M394 58h96a14 14 0 0 1 14 14v38a14 14 0 0 1-14 14v20l-24-20h-72a14 14 0 0 1-14-14V72a14 14 0 0 1 14-14Z"
        fill="var(--color-tangerine)"
      />
      <g fill="var(--color-ink)">
        <circle cx="414" cy="91" r="8" />
        <circle cx="442" cy="91" r="8" />
        <circle cx="470" cy="91" r="8" />
      </g>
    </svg>
  );
}
