"use client";

import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { Plus } from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";

export const Accordion = AccordionPrimitive.Root;

export function AccordionItem({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Item>) {
  return (
    <AccordionPrimitive.Item
      className={cn(
        "group border-b border-line last:border-b-0",
        className,
      )}
      {...props}
    />
  );
}

export function AccordionTrigger({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger>) {
  return (
    <AccordionPrimitive.Header className="flex">
      <AccordionPrimitive.Trigger
        className={cn(
          "group/trigger flex flex-1 items-start justify-between gap-6 py-5 text-left text-[1rem] font-semibold leading-snug text-heading transition-colors hover:text-accent data-[state=open]:text-accent md:text-[1.06rem]",
          className,
        )}
        {...props}
      >
        <span className="max-w-[92%] leading-snug">{children}</span>
        <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-line text-heading transition-all duration-300 group-hover/trigger:border-evergreen/40 group-data-[state=open]/trigger:rotate-45 group-data-[state=open]/trigger:border-accent group-data-[state=open]/trigger:bg-accent group-data-[state=open]/trigger:text-on-dark">
          <Plus className="size-3.5" strokeWidth={2.2} />
        </span>
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

export function AccordionContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content>) {
  return (
    <AccordionPrimitive.Content
      className="grid grid-rows-[0fr] overflow-hidden transition-[grid-template-rows] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] data-[state=open]:grid-rows-[1fr]"
      {...props}
    >
      <div className="min-h-0 overflow-hidden">
        <div
          className={cn(
            "ml-0.5 border-l-2 border-accent/35 pb-6 pl-4 pr-10 text-[0.93rem] leading-[1.7] text-muted",
            className,
          )}
        >
          {children}
        </div>
      </div>
    </AccordionPrimitive.Content>
  );
}
