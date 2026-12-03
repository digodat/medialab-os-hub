"use client";

import { useEffect, useId, useRef, useState } from "react";
import { InformationCircleIcon } from "@heroicons/react/24/outline";
import { useTranslations } from "next-intl";

export function SectionInfoButton({ title, details }: { title: string; details: string[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const popoverId = useId();
  const t = useTranslations("multiClient.technicalDetails");

  useEffect(() => {
    if (!isOpen) return;
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isOpen]);

  return (
    <span ref={wrapperRef} className="relative ml-1.5 inline-block align-middle">
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        aria-label={t("button")}
        aria-expanded={isOpen}
        aria-controls={popoverId}
        title={t("button")}
        className="inline-flex h-6 w-6 items-center justify-center rounded-full text-foreground/45 transition-colors hover:text-brand"
      >
        <InformationCircleIcon className="h-5 w-5" />
      </button>
      {isOpen ? (
        <span
          id={popoverId}
          role="dialog"
          aria-label={title}
          className="absolute left-0 top-8 z-50 block w-[380px] max-w-[80vw] rounded-xl border border-foreground/10 bg-white/90 px-4 py-3 text-left shadow-lg backdrop-blur-md"
        >
          <span className="block text-sm font-bold tracking-tight text-foreground">{title}</span>
          <span className="mt-2 block space-y-1.5">
            {details.map((detail) => (
              <span
                key={detail}
                className="flex gap-2 text-[13px] leading-relaxed text-foreground/60"
              >
                <span className="mt-[8px] h-1 w-1 shrink-0 rounded-full bg-brand" />
                {detail}
              </span>
            ))}
          </span>
        </span>
      ) : null}
    </span>
  );
}
