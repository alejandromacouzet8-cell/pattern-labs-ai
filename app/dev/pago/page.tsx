// Pantalla de pago DE MENTIRAS para pruebas locales (STRIPE_FAKE=1). En Vercel responde 404.
import { notFound } from "next/navigation";
import { isFakeStripeEnabled } from "@/lib/server/dev/fake-stripe";
import { FakePay } from "./FakePay";

export const dynamic = "force-dynamic";

export default async function FakeCheckoutPage({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  if (!isFakeStripeEnabled()) notFound();
  const { session_id } = await searchParams;
  if (!session_id) notFound();
  return <FakePay sessionId={session_id} />;
}
