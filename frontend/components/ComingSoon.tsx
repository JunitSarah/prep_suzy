import PageHeader from "@/components/PageHeader";
import { wrap } from "@/components/ui";

export default function ComingSoon({ title, phase }: { title: string; phase: string }) {
  return (
    <>
      <PageHeader title={title} />
      <p className={`${wrap} py-12 text-muted`}>This screen is built in {phase}.</p>
    </>
  );
}
