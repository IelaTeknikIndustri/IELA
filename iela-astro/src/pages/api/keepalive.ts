import type { APIRoute } from 'astro';
import { supabase, supabaseAdmin } from '../../lib/supabase';

async function runKeepAlive(): Promise<Response> {
  const client = supabaseAdmin || supabase;
  const start = Date.now();

  try {
    const { data, error } = await client
      .from('pengaturan')
      .select('param_id')
      .limit(1);

    const dbActive = !error && Array.isArray(data);

    return new Response(
      JSON.stringify({
        ok: dbActive,
        dbActive,
        latencyMs: Date.now() - start,
        checkedAt: new Date().toISOString(),
        error: error ? error.message : undefined
      }),
      {
        status: dbActive ? 200 : 503,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0'
        }
      }
    );
  } catch (err: any) {
    return new Response(
      JSON.stringify({
        ok: false,
        dbActive: false,
        latencyMs: Date.now() - start,
        checkedAt: new Date().toISOString(),
        error: err?.message || 'Keep-alive query failed'
      }),
      {
        status: 503,
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0'
        }
      }
    );
  }
}

export const GET: APIRoute = async () => runKeepAlive();
export const POST: APIRoute = async () => runKeepAlive();
