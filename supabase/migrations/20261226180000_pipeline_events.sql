-- Real steps of the pipelines, for the live infrastructure map. Written by functions/_shared/pipeline-step.ts.
-- Codes, ids and times only; kept for 3 days.
CREATE TABLE IF NOT EXISTS public.pipeline_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  at timestamptz NOT NULL DEFAULT now(),
  pipeline text NOT NULL,
  stage text NOT NULL,
  state text NOT NULL CHECK (state IN ('start', 'ok', 'skip', 'fail')),
  object_id uuid,
  run_id uuid
);
CREATE INDEX IF NOT EXISTS idx_pipeline_events_at ON public.pipeline_events (at);
ALTER TABLE public.pipeline_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.pipeline_events FROM anon, authenticated;
GRANT ALL ON public.pipeline_events TO service_role;
SELECT cron.schedule('purge-pipeline-events', '20 3 * * *', $$DELETE FROM public.pipeline_events WHERE at < now() - interval '3 days'$$);
NOTIFY pgrst, 'reload schema';
