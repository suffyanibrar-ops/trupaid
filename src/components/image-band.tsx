import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { Icon } from "@/components/icon";
import { Photo } from "@/components/photo";
import { cn } from "@/lib/utils";

/**
 * Editorial image band.
 *
 * A wide photograph with a glass caption carrying the point of the image. Used
 * between content sections so a page gets visual rhythm without the photo
 * competing with the section's own heading. Decorative overlay is aria-hidden;
 * the image keeps descriptive alt text for search and screen readers.
 */
export function ImageBand({
  src,
  alt,
  eyebrow,
  title,
  caption,
  chips,
  href,
  hrefLabel,
  icon = "CheckCircle2",
  tone = "light",
  height = "md",
  objectPosition,
  className,
}: {
  src: string;
  alt: string;
  eyebrow?: string;
  title?: string;
  caption?: string;
  chips?: string[];
  href?: string;
  hrefLabel?: string;
  icon?: string;
  tone?: "light" | "dark";
  height?: "sm" | "md" | "lg";
  objectPosition?: CSSProperties["objectPosition"];
  className?: string;
}) {
  const heights = {
    sm: "h-[220px] sm:h-[300px]",
    md: "h-[250px] sm:h-[360px] lg:h-[420px]",
    lg: "h-[280px] sm:h-[400px] lg:h-[480px]",
  } as const;

  return (
    <figure className={cn("image-frame relative", className)}>
      <div className="relative">
        <Photo src={src} alt={alt} className={cn("w-full object-cover", heights[height])} objectPosition={objectPosition} loading="lazy" />
        <div aria-hidden className={cn(
          "pointer-events-none absolute inset-0",
          tone === "dark"
            ? "bg-gradient-to-t from-ink/75 via-ink/10 to-transparent"
            : "bg-gradient-to-t from-ink/60 via-transparent to-transparent",
        )} />

        {/* On phones, keep only a short readable title over the photo. */}
        <figcaption className="absolute inset-x-4 bottom-4 sm:hidden">
          {eyebrow ? <p className="flex items-center gap-1.5 text-[0.65rem] font-bold uppercase tracking-[0.14em] text-white/85">
            <Icon name={icon} className="size-3.5" /> {eyebrow}
          </p> : null}
          {title ? <p className="mt-1.5 max-w-[34rem] font-display text-[1.12rem] font-semibold leading-snug tracking-[-0.02em] text-white [text-shadow:0_1px_12px_rgba(0,0,0,0.55)]">{title}</p> : null}
        </figcaption>

        {/* Larger viewports can carry the editorial caption on-image without
            obscuring too much photography; the mobile copy moves below. */}
        <figcaption className="glass absolute inset-x-5 bottom-5 hidden max-w-[34rem] rounded-2xl p-5 sm:block">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="min-w-0 flex-1">
              {eyebrow ? <p className="flex items-center gap-1.5 text-[0.62rem] font-bold uppercase tracking-[0.14em] text-accent">
                <Icon name={icon} className="size-3.5" /> {eyebrow}
              </p> : null}
              {title ? <p className="mt-1.5 font-display text-[1.2rem] font-semibold leading-snug tracking-[-0.02em] text-heading">{title}</p> : null}
              {caption ? <p className="mt-1.5 max-w-xl text-[0.84rem] leading-relaxed text-muted">{caption}</p> : null}
            </div>
            {href && hrefLabel ? <Link href={href} className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-line bg-paper px-3.5 py-2 text-[0.78rem] font-semibold text-heading transition-colors hover:border-evergreen/40 hover:text-accent">
              {hrefLabel} <ArrowRight aria-hidden className="size-3.5" />
            </Link> : null}
          </div>
          {chips?.length ? <ul className="mt-3 flex flex-wrap gap-1.5">{chips.map((chip) => <li key={chip} className="rounded-full border border-line bg-sage/70 px-2.5 py-1 text-[0.72rem] font-semibold text-pine">{chip}</li>)}</ul> : null}
        </figcaption>
      </div>

      {/* Clear, non-overlapping mobile caption and action. */}
      <div className="space-y-3 bg-paper p-4 sm:hidden">
        {caption ? <p className="text-[0.9rem] leading-relaxed text-muted">{caption}</p> : null}
        {chips?.length ? <ul className="flex flex-wrap gap-1.5">{chips.map((chip) => <li key={chip} className="rounded-full border border-line bg-sage/70 px-2.5 py-1 text-[0.72rem] font-semibold text-pine">{chip}</li>)}</ul> : null}
        {href && hrefLabel ? <Link href={href} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-evergreen px-4 py-2.5 text-sm font-semibold text-on-dark transition-colors hover:bg-forest">
          {hrefLabel} <ArrowRight aria-hidden className="size-4" />
        </Link> : null}
      </div>
    </figure>
  );
}

/**
 * Split media panel — photo beside a short checklist. Used on pages where the
 * image should sit next to supporting points rather than under them.
 */
export function MediaSplit({
  src,
  alt,
  eyebrow,
  title,
  points,
  href,
  hrefLabel,
  reverse = false,
  objectPosition,
  className,
}: {
  src: string;
  alt: string;
  eyebrow: string;
  title: string;
  points: string[];
  href?: string;
  hrefLabel?: string;
  reverse?: boolean;
  objectPosition?: CSSProperties["objectPosition"];
  className?: string;
}) {
  return (
    <div className={cn("grid items-center gap-8 lg:grid-cols-2 lg:gap-12", className)}>
      <figure className={cn("image-frame relative", reverse && "lg:order-2")}>
        <Photo src={src} alt={alt} className="h-[260px] w-full object-cover sm:h-[320px]" objectPosition={objectPosition} loading="lazy" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
      </figure>

      <div className={cn(reverse && "lg:order-1")}>
        <span className="eyebrow">{eyebrow}</span>
        <h3 className="mt-4 font-display text-[1.6rem] font-semibold leading-tight tracking-[-0.03em] text-heading sm:text-[1.9rem]">
          {title}
        </h3>
        <ul className="mt-5 space-y-2.5">
          {points.map((point) => (
            <li key={point} className="flex items-start gap-2.5 text-[0.9rem] leading-relaxed text-muted">
              <span aria-hidden className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-mint text-pine">
                <Icon name="Check" className="size-2.5" />
              </span>
              {point}
            </li>
          ))}
        </ul>
        {href && hrefLabel ? (
          <Link
            href={href}
            className="mt-6 inline-flex items-center gap-1.5 text-[0.84rem] font-semibold text-accent transition-colors hover:text-evergreen"
          >
            {hrefLabel} <ArrowRight aria-hidden className="size-3.5" />
          </Link>
        ) : null}
      </div>
    </div>
  );
}
