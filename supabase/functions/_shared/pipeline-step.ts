/**
 * One row in public.pipeline_events per real step of a pipeline: what the live infrastructure map draws.
 * Codes, ids and times only: never titles, addresses, names or error texts. The map decides how a code reads.
 *
 * It must never disturb the pipeline: it does not throw and gives up after a second. Await it, because an
 * unfinished request may be dropped when the function returns.
 */
export type StepState = 'start' | 'ok' | 'skip' | 'fail'

export async function recordStep(
  pipeline: string,
  stage: string,
  state: StepState,
  ids: { objectId?: string; runId?: string },
): Promise<void> {
  try {
    const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const res = await fetch(`${Deno.env.get('SUPABASE_URL')}/rest/v1/pipeline_events`, {
      method: 'POST',
      headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify({
        at: new Date().toISOString(), pipeline, stage, state,
        object_id: ids.objectId ?? null, run_id: ids.runId ?? null,
      }),
      signal: AbortSignal.timeout(1000),
    })
    if (!res.ok) console.warn(`pipeline step not recorded: HTTP ${res.status}`)
    await res.body?.cancel()
  } catch (e) {
    console.warn(`pipeline step not recorded: ${(e as Error).name}`)
  }
}
