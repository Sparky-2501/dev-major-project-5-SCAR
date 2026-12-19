import Link from "next/link";
import { ArrowRight } from "lucide-react";

type Props = { href: string; children: React.ReactNode; variant?: "gold" | "outline" | "ghost"; arrow?: boolean; className?: string };
const styles = {
  gold: "bg-gold text-gold-fg hover:brightness-110",
  outline: "border border-current hover:bg-fg hover:text-bg",
  ghost: "hover:text-gold",
};
export function ButtonLink({ href, children, variant = "gold", arrow, className = "" }: Props) {
  return (
    <Link href={href} className={`group inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-medium tracking-wide transition ${styles[variant]} ${className}`}>
      {children}
      {arrow && <ArrowRight size={16} className="transition group-hover:translate-x-1" />}
    </Link>
  );
}
