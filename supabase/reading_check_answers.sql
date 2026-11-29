-- ============================================================================
--  Haaraya: save each child's reading-check answers
--
--  Until now only the final pass was saved (score = total, always passed).
--  This keeps every question's answers so teachers can see what was missed:
--    answers            [{ q, answer, picks: [...], first_right }] per question
--    first_try_correct  questions right first time
--    write_prompt / write_answer / write_typed / write_correct
--                       the optional "Try writing it" box after the check
--
--  record_reading_check_v2() saves a check and returns its id;
--  record_reading_check_writing() adds what the child typed in the writing box.
--  The old record_reading_check() stays, so nothing already live breaks.
--  Same access rule as before: only for a child the caller can see.
--  Idempotent.
-- ============================================================================
alter table public.reading_check_results add column if not exists answers jsonb;
alter table public.reading_check_results add column if not exists first_try_correct integer;
alter table public.reading_check_results add column if not exists write_prompt text;
alter table public.reading_check_results add column if not exists write_answer text;
alter table public.reading_check_results add column if not exists write_typed text;
alter table public.reading_check_results add column if not exists write_correct boolean;

create or replace function public.record_reading_check_v2(
  p_child_id uuid,
  p_book_code text,
  p_score integer default null,
  p_total integer default null,
  p_reader_key text default null,
  p_answers jsonb default null,
  p_first_try integer default null,
  p_write_prompt text default null,
  p_write_answer text default null
)
returns uuid
language plpgsql security definer set search_path = public as $$
declare new_id uuid;
begin
  if coalesce(p_book_code, '') = '' then raise exception 'book_code required'; end if;
  if p_child_id is null or not public.can_see_child(p_child_id) then
    raise exception 'not permitted for this child';
  end if;
  if p_answers is not null and jsonb_typeof(p_answers) <> 'array' then raise exception 'answers must be a list'; end if;
  insert into public.reading_check_results
    (child_id, reader_key, book_code, passed, score, total, answers, first_try_correct, write_prompt, write_answer, created_at)
  values
    (p_child_id, p_reader_key, p_book_code, true, p_score, p_total, p_answers,
     case when p_first_try between 0 and coalesce(p_total, p_first_try) then p_first_try end,
     left(p_write_prompt, 500), left(p_write_answer, 200), now())
  returning id into new_id;
  return new_id;
end $$;
revoke all on function public.record_reading_check_v2(uuid, text, integer, integer, text, jsonb, integer, text, text) from public, anon;
grant execute on function public.record_reading_check_v2(uuid, text, integer, integer, text, jsonb, integer, text, text) to authenticated;

-- What the child typed in the writing box. Once per check, within a day of it.
-- Spelled correctly = same letters as the expected answer, ignoring capitals,
-- spaces at the ends and a full stop at the end.
create or replace function public.record_reading_check_writing(p_result uuid, p_typed text)
returns boolean
language plpgsql security definer set search_path = public as $$
declare r public.reading_check_results; ok boolean;
begin
  select * into r from public.reading_check_results where id = p_result;
  if not found or r.child_id is null or not public.can_see_child(r.child_id) then raise exception 'not permitted'; end if;
  if r.write_typed is not null or r.created_at < now() - interval '1 day' then return r.write_correct; end if;
  if coalesce(btrim(p_typed), '') = '' then return null; end if;
  ok := case when r.write_answer is null then null
             else lower(regexp_replace(btrim(p_typed), '[.!]+$', '')) = lower(regexp_replace(btrim(r.write_answer), '[.!]+$', '')) end;
  update public.reading_check_results set write_typed = left(btrim(p_typed), 200), write_correct = ok where id = p_result;
  return ok;
end $$;
revoke all on function public.record_reading_check_writing(uuid, text) from public, anon;
grant execute on function public.record_reading_check_writing(uuid, text) to authenticated;

-- Teachers, school admins and parents could not read reading_check_results at
-- all (no SELECT grant), so reading checks never showed. The policy
-- rcr_read_own still limits rows to children the caller can see.
grant select on public.reading_check_results to authenticated;
