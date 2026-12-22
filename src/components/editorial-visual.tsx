import { Photo } from "@/components/photo";
import { cn } from "@/lib/utils";

/** Editorial media panel for text-heavy routes; imagery is route-specific, never decorative-only. */
export function EditorialVisual({
  src,
  alt,
  eyebrow,
  title,
  description,
  className,
}: {
  src: string;
  alt: string;
  eyebrow: string;
  title: string;
  description: string;
  className?: string;
}) {
  return (
    <figure className={cn("grid overflow-hidden rounded-[1.75rem] border border-line bg-paper shadow-soft md:grid-cols-[1.08fr_0.92fr]", className)}>
      <div className="relative min-h-[190px] overflow-hidden bg-sage sm:min-h-[250px] md:min-h-[310px]">
        <Photo src={src} alt={alt} className="absolute inset-0 size-full object-cover" loading="lazy" />
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent md:bg-gradient-to-r" />
      </div>
      <figcaption className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
        <p className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-evergreen">{eyebrow}</p>
        <h2 className="mt-3 max-w-lg font-display text-[1.45rem] font-semibold leading-[1.12] tracking-[-0.03em] text-heading sm:text-[1.8rem]">{title}</h2>
        <p className="mt-3 max-w-xl text-[0.9rem] leading-relaxed text-muted">{description}</p>
      </figcaption>
    </figure>
  );
}
