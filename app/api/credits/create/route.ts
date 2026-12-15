import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '../../../../lib/supabase/server';

/**
 * Crea los créditos de bienvenida del usuario AUTENTICADO.
 * Antes aceptaba cualquier userId sin sesión y usaba la service role: cualquiera podía
 * regalarse créditos. Ahora el userId sale de la sesión verificada, no del body.
 */
export async function POST() {
  const auth = await createServerClient();
  const { data: { user }, error: userError } = await auth.auth.getUser();
  if (userError || !user) {
    return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  try {
    const { data: existing } = await supabase
      .from('credits')
      .select('balance')
      .eq('user_id', user.id)
      .maybeSingle();
    if (existing) {
      return new Response(JSON.stringify({ success: true, alreadyExists: true }), { status: 200 });
    }

    const { error } = await supabase
      .from('credits')
      .insert({ user_id: user.id, balance: 5, description: '5 créditos gratis de bienvenida' });

    if (error) {
      console.error('[credits] insert error:', error.code);
      return new Response(JSON.stringify({ error: 'No se pudieron crear los créditos' }), { status: 400 });
    }
    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch {
    return new Response(JSON.stringify({ error: 'Error interno' }), { status: 500 });
  }
}
