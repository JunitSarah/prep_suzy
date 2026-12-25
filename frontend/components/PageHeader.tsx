import type { ReactNode } from "react";
import { wrap } from "@/components/ui";

type Props = {
  title: ReactNode;
  description?: ReactNode;
  before?: ReactNode;
  children?: ReactNode;
  size?: "large" | "compact";
};

export default function PageHeader({ title, description, before, children, size = "large" }: Props) {
  const compact = size === "compact";
  return (
    <div className="bg-ink text-white">
      <div className={`${wrap} flex flex-wrap items-end justify-between gap-x-12 gap-y-8 ${
          compact ? "py-6" : "py-10 sm:py-12"
        }`}>
        <div className="min-w-0 flex-[1_1_320px]">
          {before}
          <h1
            className={`font-display leading-[1.08] font-bold tracking-tight wrap-anywhere ${
              compact ? "text-[30px] sm:text-5xl" : "text-[38px] sm:text-[56px]"
            }`}
          >
            {title}
          </h1>
          {description && <div className={`max-w-[620px] text-soft ${compact ? "mt-2" : "mt-3.5 text-lg"}`}>{description}</div>}
        </div>
        {children}
      </div>
    </div>
  );
}
