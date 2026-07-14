-- Add ionos_message_id and source columns to tax_responses for IMAP polling deduplication
-- source: 'resend_webhook' (existing) | 'ionos_poll' (new IMAP poller)

ALTER TABLE public.tax_responses
  ADD COLUMN IF NOT EXISTS ionos_message_id TEXT,
  ADD COLUMN IF NOT EXISTS source TEXT NOT NULL DEFAULT 'resend_webhook';

ALTER TABLE public.tax_responses
  ADD CONSTRAINT tax_responses_source_check
  CHECK (source IN ('resend_webhook', 'ionos_poll'));

-- Partial unique index: dedup by Message-ID only for IMAP-sourced rows
CREATE UNIQUE INDEX IF NOT EXISTS idx_tax_responses_ionos_msg_id
  ON public.tax_responses(ionos_message_id)
  WHERE ionos_message_id IS NOT NULL;

-- ─── pg_cron: poll Ionos IMAP every 15 min on weekdays 08h–18h UTC ───────────

CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net;

DO $$
BEGIN
  PERFORM cron.unschedule('poll-ionos-inbox');
EXCEPTION WHEN OTHERS THEN
  NULL;
END;
$$;

SELECT cron.schedule(
  'poll-ionos-inbox',
  '*/15 8-18 * * 1-5',
  format(
    $$
    SELECT net.http_post(
      url        := %L,
      headers    := '{"Authorization": "Bearer %s", "Content-Type": "application/json"}'::jsonb,
      body       := '{}'::jsonb,
      timeout_milliseconds := 55000
    ) AS request_id;
    $$,
    'https://gcncihpqwugcshmgxfwe.supabase.co/functions/v1/poll-ionos-inbox',
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdjbmNpaHBxd3VnY3NobWd4ZndlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTc4NzgzMjAsImV4cCI6MjA3MzQ1NDMyMH0.y7j4sC-V69XeQ0lawfXgdBOvBuD_leJpHvx-gl-imP4'
  )
);

-- Verify:
-- SELECT * FROM cron.job WHERE jobname = 'poll-ionos-inbox';
-- SELECT * FROM cron.job_run_details WHERE jobid = (SELECT jobid FROM cron.job WHERE jobname = 'poll-ionos-inbox') ORDER BY start_time DESC LIMIT 20;
