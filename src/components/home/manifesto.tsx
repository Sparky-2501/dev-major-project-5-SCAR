import { Reveal } from "@/components/ui/reveal";
import { ButtonLink } from "@/components/ui/button";

export function Manifesto() {
  return (
    <section className="container-x pt-32 text-center">
      <Reveal>
        <p className="eyebrow mb-6">The Scar idea</p>
        <blockquote className="font-display mx-auto max-w-4xl text-3xl font-medium leading-snug md:text-5xl">
          “Looking good is not a woman&apos;s job. A man who cares how he dresses is a man who respects himself.”
        </blockquote>
        <div className="mt-10"><ButtonLink href="/shop" arrow variant="outline">Start exploring</ButtonLink></div>
      </Reveal>
    </section>
  );
}
