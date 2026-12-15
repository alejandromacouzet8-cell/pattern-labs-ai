import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';

export async function GET(request: NextRequest) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get('code');

  if (code) {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) =>
              request.cookies.set(name, value)
            );
          },
        },
      }
    );

    await supabase.auth.exchangeCodeForSession(code);

    // Obtener el usuario actual
    const { data: { user } } = await supabase.auth.getUser();

    if (user) {
      // Verificar si ya tiene créditos
      const { data: existingCredits } = await supabase
        .from('credits')
        .select('balance')
        .eq('user_id', user.id)
        .single();

      // Si no tiene créditos, crear 5 gratis (primera vez con Google).
      // Se hace aquí mismo con el usuario ya verificado (antes llamaba a un endpoint abierto).
      if (!existingCredits && process.env.SUPABASE_SERVICE_ROLE_KEY) {
        try {
          const admin = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY
          );
          await admin
            .from('credits')
            .insert({ user_id: user.id, balance: 5, description: '5 créditos gratis de bienvenida' });
        } catch {
          console.error('[auth/callback] no se pudieron crear los créditos de bienvenida');
        }
      }
    }
  }

  // Redirigir al home
  return NextResponse.redirect(requestUrl.origin);
}
