import * as React from "react";
import { cn } from "@/lib/utils";

const fieldBase =
  "w-full rounded-xl border border-line bg-input px-4 text-[0.94rem] text-heading placeholder:text-faint shadow-[inset_0_1px_2px_rgba(23,43,69,0.04)] transition-all duration-200 focus:border-evergreen/60 focus:outline-none focus:ring-4 focus:ring-evergreen/10 disabled:opacity-60";

export function Label({
  className,
  ...props
}: React.ComponentProps<"label">) {
  return (
    <label
      className={cn(
        "mb-1.5 block text-[0.72rem] font-bold uppercase tracking-[0.12em] text-heading/70",
        className,
      )}
      {...props}
    />
  );
}

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(fieldBase, "h-11", className)} {...props} />;
}

export function Textarea({
  className,
  ...props
}: React.ComponentProps<"textarea">) {
  return (
    <textarea className={cn(fieldBase, "min-h-28 py-3", className)} {...props} />
  );
}

export function Select({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <select
      className={cn(
        fieldBase,
        "h-11 appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2216%22 height=%2216%22 fill=%22none%22 stroke=%22%231d4f98%22 stroke-width=%221.6%22><path d=%22M4 6l4 4 4-4%22/></svg>')] bg-[right_0.9rem_center] bg-no-repeat pr-10",
        className,
      )}
      {...props}
    />
  );
}

export function FieldError({ children, id }: { children?: React.ReactNode; id?: string }) {
  if (!children) return null;
  return <p id={id} role="alert" aria-live="polite" className="mt-1 text-xs font-medium text-clay">{children}</p>;
}

export function Badge({
  children,
  className,
  tone = "mint",
}: {
  children: React.ReactNode;
  className?: string;
  tone?: "mint" | "outline" | "gold" | "dark";
}) {
  const tones = {
    mint: "bg-mint/70 text-pine border-transparent",
    outline: "bg-transparent text-heading border-line",
    gold: "bg-gold/15 text-gold-ink border-gold/30",
    dark: "bg-white/10 text-on-dark border-white/15",
  } as const;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[0.68rem] font-bold uppercase tracking-[0.1em]",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
