// 404 para cualquier dirección que no exista (el sitio no tiene un layout raíz único).
import type { Metadata } from "next";
import Link from "next/link";
import { es } from "@/lib/i18n/es";
import "./globals.css";

export const metadata: Metadata = { title: es.notFound.title, robots: { index: false } };

export default function GlobalNotFound() {
  return (
    <html lang="es-MX">
      <body>
        <main className="mx-auto flex min-h-[100dvh] w-full max-w-[560px] flex-col justify-center px-5">
          <p className="numero text-[120px] text-marca">404</p>
          <h1 className="mt-4 text-[32px] font-extrabold leading-tight">{es.notFound.title}</h1>
          <p className="mt-2 text-[18px] text-niebla">{es.notFound.body}</p>
          <Link href="/analizar" className="mt-8 inline-flex min-h-[54px] items-center justify-center rounded-full bg-marca px-6 text-[17px] font-extrabold text-noche no-underline">
            {es.common.cta}
          </Link>
        </main>
      </body>
    </html>
  );
}
