-- ============================================================
-- Haaraya - tts-cache bucket
-- Public bucket of read-aloud clips made by the `tts` Edge Function.
-- Anyone can play a clip; only the Edge Function (service role) writes.
-- ============================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('tts-cache', 'tts-cache', true, 5242880, array['audio/wav'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
