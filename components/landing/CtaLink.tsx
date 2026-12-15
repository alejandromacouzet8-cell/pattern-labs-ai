"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { buttonClass } from "@/components/ui/Button";
import { captureAttribution, track } from "@/lib/client/track";

/** Botón principal de la landing: lleva a analizar y registra el clic en el embudo. */
export function CtaLink({ href, children, className = "", mode }: { href: string; children: ReactNode; className?: string; mode?: string }) {
  return (
    <Link
      href={href}
      className={buttonClass("primary", className)}
      onClick={() => {
        captureAttribution();
        track("landing_cta", { mode });
      }}
    >
      {children}
    </Link>
  );
}
