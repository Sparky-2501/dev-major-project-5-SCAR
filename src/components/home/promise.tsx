import { PackageCheck, RefreshCcw, ShieldCheck, Sparkles } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";

const items = [
  { Icon: Sparkles, title: "Small batches", text: "Limited stock per size, so you are not wearing what everyone else is." },
  { Icon: PackageCheck, title: "Quality checked", text: "Every piece is inspected before it is packed." },
  { Icon: RefreshCcw, title: "Easy returns", text: "Wrong size? Exchange it without the drama." },
  { Icon: ShieldCheck, title: "Secure checkout", text: "Your details stay private and protected." },
];
export function Promise() {
  return (
    <section className="container-x pt-28">
      <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        {items.map(({ Icon, title, text }, n) => (
          <Reveal key={title} delay={n * 0.08} className="bg-bg p-8">
            <Icon size={22} className="text-gold" />
            <h3 className="mt-5 text-[15px] font-medium">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
