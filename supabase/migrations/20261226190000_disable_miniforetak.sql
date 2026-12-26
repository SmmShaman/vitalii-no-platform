-- miniforetak.no does not answer. It was listed twice, and 2 x 60 s used up the whole 120 s budget of its batch,
-- so the six sources after it were not read. Owner decision 2026-12-26. Set is_active = true to bring it back.
UPDATE public.news_monitor_sources SET is_active = false
WHERE rss_url IN ('https://miniforetak.no/feed/', 'https://miniforetak.no/feed');
