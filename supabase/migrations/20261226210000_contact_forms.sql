-- Messages from the contact form on vitalii.no. The table existed only in the old managed project.
-- Written by functions/send-contact-email with the service role; personal data, so no public access.
CREATE TABLE IF NOT EXISTS public.contact_forms (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  name text NOT NULL,
  email text NOT NULL,
  message text NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_contact_forms_created_at ON public.contact_forms (created_at DESC);
ALTER TABLE public.contact_forms ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.contact_forms FROM anon, authenticated;
GRANT ALL ON public.contact_forms TO service_role;
NOTIFY pgrst, 'reload schema';
