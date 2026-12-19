import { Reveal } from "./reveal";
export function SectionHeading({ eyebrow, title, action }: { eyebrow: string; title: string; action?: React.ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-6">
      <Reveal>
        <p className="eyebrow mb-3">{eyebrow}</p>
        <h2 className="font-display text-4xl font-medium leading-tight md:text-5xl">{title}</h2>
      </Reveal>
      {action}
    </div>
  );
}
