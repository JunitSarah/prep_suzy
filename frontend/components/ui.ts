// Shared class names, so every screen uses the same buttons, cards and fields.
export const wrap = "mx-auto w-full max-w-[1160px] px-6";

const button =
  "inline-flex min-h-[52px] items-center justify-center rounded-full px-7 text-center font-semibold disabled:cursor-not-allowed disabled:opacity-50";
export const primaryButton = `${button} bg-ink text-white hover:bg-[#2c2e37]`;
export const secondaryButton = `${button} border-2 border-edge bg-white text-ink hover:border-ink`;
export const dangerButton = `${button} border-2 border-edge bg-white text-bad hover:border-bad`;
export const linkButton =
  "inline-flex min-h-11 items-center font-semibold text-link underline underline-offset-4 hover:text-ink";

export const card = "rounded-[22px] border-2 border-b-[7px] border-line bg-white";
export const field =
  "min-h-[50px] w-full rounded-xl border-2 border-edge bg-white px-3.5 py-2.5 text-base font-medium text-ink placeholder:text-muted";
export const label = "mb-1.5 block text-[15px] font-semibold text-[#3a3d47]";
export const sectionTitle = "font-display text-[26px] leading-tight font-bold";

export function chip(selected: boolean): string {
  return `min-h-[46px] rounded-full border-2 px-[18px] text-base font-semibold disabled:opacity-50 ${
    selected ? "border-ink bg-ink text-white" : "border-edge bg-white text-ink hover:border-ink"
  }`;
}
