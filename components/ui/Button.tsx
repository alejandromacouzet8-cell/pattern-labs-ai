import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ink" | "ink-outline" | "ghost";

const base =
  "inline-flex min-h-[54px] items-center justify-center gap-2 rounded-full px-6 text-center text-[17px] font-extrabold leading-tight transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60";

const variants: Record<Variant, string> = {
  primary: "bg-marca text-noche",
  secondary: "border-[1.5px] border-linea bg-transparent font-bold text-papel",
  // sobre campos claros (amarillo, lila, papel)
  ink: "bg-noche text-marca",
  "ink-outline": "border-[2.5px] border-noche bg-transparent text-noche",
  ghost: "min-h-[44px] bg-transparent px-3 font-bold text-papel underline underline-offset-4",
};

export function buttonClass(variant: Variant = "primary", extra = ""): string {
  return `${base} ${variants[variant]} ${extra}`.trim();
}

export function Button({
  variant = "primary",
  className = "",
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; children: ReactNode }) {
  return (
    <button type="button" className={buttonClass(variant, className)} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  className = "",
  children,
  prefetch,
}: {
  href: string;
  variant?: Variant;
  className?: string;
  children: ReactNode;
  prefetch?: boolean;
}) {
  return (
    <Link href={href} prefetch={prefetch} className={buttonClass(variant, className)}>
      {children}
    </Link>
  );
}
