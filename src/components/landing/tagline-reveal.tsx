"use client";

import { useEffect, useRef, useState } from "react";

import { LANDING_TAGLINE, LANDING_TAGLINE_NOTE } from "@/lib/landing";
import { cn } from "@/lib/utils";

export function TaglineReveal({ text }: { text: string }) {
  const words = text.split(" ");
  const refs = useRef<Array<HTMLSpanElement | null>>([]);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const [active, setActive] = useState<Set<number>>(
    () => new Set(words.map((_, index) => index)),
  );

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let cancelled = false;
    const frame = requestAnimationFrame(() => {
      if (cancelled) return;

      setActive(new Set());

      const observer = new IntersectionObserver(
        (entries) => {
          setActive((previous) => {
            const next = new Set(previous);

            for (const entry of entries) {
              if (!entry.isIntersecting) continue;

              const index = Number((entry.target as HTMLElement).dataset.index);
              if (Number.isInteger(index)) next.add(index);
            }

            return next;
          });
        },
        { rootMargin: "0px 0px -20% 0px", threshold: 0.1 },
      );

      observerRef.current = observer;

      for (const word of refs.current) {
        if (word) observer.observe(word);
      }
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      observerRef.current?.disconnect();
    };
  }, [text]);

  return (
    <p className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl lg:text-5xl">
      {words.map((word, index) => (
        <span key={`${word}-${index}`}>
          <span
            ref={(node) => {
              refs.current[index] = node;
            }}
            data-index={index}
            style={{ transitionDelay: `${Math.min(index * 35, 700)}ms` }}
            className={cn(
              "inline-block transition-colors duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
              active.has(index) ? "text-foreground" : "text-muted-foreground",
            )}
          >
            {word}
          </span>
          {index < words.length - 1 ? " " : null}
        </span>
      ))}
    </p>
  );
}

export function TaglineSection() {
  return (
    <section
      aria-labelledby="tagline-title"
      className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <p className="text-primary font-mono text-xs tracking-[0.18em] uppercase">
        The contract
      </p>
      <h2 id="tagline-title" className="sr-only">
        The War Room contract
      </h2>
      <div className="mt-8 max-w-[680px]">
        <TaglineReveal text={LANDING_TAGLINE} />
      </div>
      <p className="text-muted-foreground mt-6 max-w-[680px] text-base leading-6">
        {LANDING_TAGLINE_NOTE}
      </p>
    </section>
  );
}
