-- Queue of digest thumbnails drawn by Higgsfield (worker on A1, scripts/thumbnail-worker).
-- Rows are never deleted: `items` keeps the full prompt of every picture ever ordered.
-- items: [{index, style, style_name, prompt, hf_job_id, status, url, error}]
CREATE TABLE IF NOT EXISTS public.thumbnail_jobs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  target_date date NOT NULL,
  kind text NOT NULL CHECK (kind IN ('auto', 'variants')),
  status text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued', 'claimed', 'done', 'failed')),
  headline text NOT NULL,
  youtube_video_id text,
  chat_id bigint,
  items jsonb NOT NULL,
  attempts int NOT NULL DEFAULT 0,
  not_before timestamptz NOT NULL DEFAULT now(),
  claimed_at timestamptz,
  finished_at timestamptz,
  credits numeric,
  error text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_thumbnail_jobs_open ON public.thumbnail_jobs (created_at) WHERE status IN ('queued', 'claimed');
-- One open order per digest day: a double tap on the button must not pay twice.
CREATE UNIQUE INDEX IF NOT EXISTS uq_thumbnail_jobs_open_day ON public.thumbnail_jobs (target_date) WHERE status IN ('queued', 'claimed');
ALTER TABLE public.thumbnail_jobs ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.thumbnail_jobs FROM anon, authenticated;
GRANT ALL ON public.thumbnail_jobs TO service_role;
