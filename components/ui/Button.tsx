import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ink" | "ink-outline" | "ghost";
/** lg: botón principal · md: acción secundaria · sm: acción dentro de un aviso · link: enlace de texto */
type Size = "xl" | "lg" | "md" | "sm" | "link";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full text-center leading-tight transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60";

const sizes: Record<Size, string> = {
  xl: "min-h-[58px] px-8 text-[19px]",
  lg: "min-h-[54px] px-6 text-[17px]",
  md: "min-h-[46px] px-5 text-[16px]",
  sm: "min-h-[44px] px-4 text-[15px]",
  link: "min-h-[44px] text-[16px]",
};

const variants: Record<Variant, string> = {
  primary: "bg-marca font-extrabold text-noche",
  secondary: "border-[1.5px] border-linea bg-transparent font-bold text-papel",
  // sobre campos claros (amarillo, lila, papel)
  ink: "bg-noche font-extrabold text-marca",
  "ink-outline": "border-[2.5px] border-noche bg-transparent font-extrabold text-noche",
  ghost: "bg-transparent font-bold text-papel underline underline-offset-4",
};

export type ButtonSize = Size;

export function buttonClass(variant: Variant = "primary", extra = "", size?: Size): string {
  return `${base} ${sizes[size ?? (variant === "ghost" ? "link" : "lg")]} ${variants[variant]} ${extra}`.trim();
}

export function Button({
  variant = "primary",
  size,
  className = "",
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size; children: ReactNode }) {
  return (
    <button type="button" className={buttonClass(variant, className, size)} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  size,
  className = "",
  children,
  prefetch,
}: {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
  prefetch?: boolean;
}) {
  return (
    <Link href={href} prefetch={prefetch} className={buttonClass(variant, `no-underline ${className}`, size)}>
      {children}
    </Link>
  );
}
