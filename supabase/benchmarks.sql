-- ============================================================================
--  Haaraya: Reading Benchmark results
--
--  Adds one table and one function. It does not change any existing table,
--  policy or function.
--
--    1. benchmark_results: one row each time a teacher gives a benchmark.
--       Keeps the totals (time, errors, self-corrections), the word-by-word
--       marks when the teacher marked on screen, the three question scores,
--       the teacher's observations, and the band worked out on the sheet.
--    2. benchmark_confirm_level(): the teacher confirms a level change after
--       a benchmark. A result never changes a child's level by itself.
--
--  Who can do what:
--    * Class teacher and school admin: give, read, correct and delete results
--      for the children they teach (any school plan; Gemmanti not required).
--    * Haaraya admin: everything.
--    * Parents: nothing. Benchmark records are staff records.
--    * Demo accounts: can give benchmarks (activity), and confirming a level
--      is recorded on the result without changing the demo pupil's level,
--      so the demo class stays as built.
--
--  Run in the Supabase SQL editor AFTER gemmanti_worksheets.sql (it reuses
--  that file's helper functions). Idempotent: safe to run more than once.
-- ============================================================================

create table if not exists public.benchmark_results (
  id                uuid primary key default gen_random_uuid(),
  child_id          uuid not null references public.children(id) on delete cascade,
  benchmark_id      text not null check (benchmark_id ~ '^BM-L(0[1-9]|1[0-2])-(MID|END)-[AB]$'),
  level             int  not null check (level between 1 and 12),
  purpose           text not null default 'check' check (purpose in ('check', 'placement')),
  method            text not null default 'totals' check (method in ('tap', 'totals')),
  words             int  not null check (words > 0),
  seconds           int  check (seconds is null or seconds >= 0),
  errors            int  not null default 0 check (errors >= 0),
  self_corrections  int  not null default 0 check (self_corrections >= 0),
  accuracy          numeric(5,1) not null,
  cwpm              int,
  band              text not null check (band in ('secure', 'instructional', 'too_hard')),
  q_scores          jsonb not null default '[]',     -- ["full","partial","none"]
  comprehension     numeric(3,1),                     -- 0 to 3
  word_marks        jsonb not null default '{}',     -- {"word index": "E"|"O"|"A"|"SC"|"R"}
  support           text,
  observations      jsonb not null default '{}',     -- patterns, fluency, understanding, next action
  next_step         text,                             -- suggestion shown to the teacher
  level_confirmed   int check (level_confirmed is null or level_confirmed between 1 and 12),
  level_confirmed_at timestamptz,
  given_at          timestamptz not null default now(),
  given_by          uuid default public.current_user_id(),
  updated_at        timestamptz not null default now(),
  updated_by        uuid
);
create index if not exists benchmark_results_child_idx on public.benchmark_results (child_id, given_at desc);

drop trigger if exists benchmark_results_stamp on public.benchmark_results;
create trigger benchmark_results_stamp before update on public.benchmark_results
  for each row execute function public.gemmanti_stamp();

alter table public.benchmark_results enable row level security;

drop policy if exists benchmark_results_read   on public.benchmark_results;
drop policy if exists benchmark_results_insert on public.benchmark_results;
drop policy if exists benchmark_results_update on public.benchmark_results;
drop policy if exists benchmark_results_delete on public.benchmark_results;

create policy benchmark_results_read on public.benchmark_results for select to authenticated
  using (public.gemmanti_is_staff_for(child_id) or public.gemmanti_is_haaraya());
create policy benchmark_results_insert on public.benchmark_results for insert to authenticated
  with check (public.gemmanti_is_staff_for(child_id) or public.gemmanti_is_haaraya());
create policy benchmark_results_update on public.benchmark_results for update to authenticated
  using (public.gemmanti_is_staff_for(child_id) or public.gemmanti_is_haaraya())
  with check (public.gemmanti_is_staff_for(child_id) or public.gemmanti_is_haaraya());
create policy benchmark_results_delete on public.benchmark_results for delete to authenticated
  using (public.gemmanti_is_staff_for(child_id) or public.gemmanti_is_haaraya());

grant select, insert, update, delete on public.benchmark_results to authenticated;

-- ---------- teacher confirms a level after a benchmark ----------------------
create or replace function public.benchmark_confirm_level(p_result uuid, p_level int)
returns int
language plpgsql security definer set search_path = public as $$
declare
  r public.benchmark_results;
  lvl uuid;
  demo boolean;
begin
  select * into r from public.benchmark_results where id = p_result;
  if not found then raise exception 'result not found'; end if;
  if not (public.gemmanti_is_staff_for(r.child_id) or public.gemmanti_is_haaraya()) then
    raise exception 'not allowed';
  end if;
  if p_level is null or p_level < 1 or p_level > 12 then raise exception 'level must be 1 to 12'; end if;
  select id into lvl from public.levels where level_number = p_level limit 1;
  if lvl is null then raise exception 'level % not found', p_level; end if;

  -- Demo accounts (same rule as the website: an @haaraya-demo.com email).
  select coalesce(lower(u.email) like '%@haaraya-demo.com', false) into demo
    from public.users u where u.auth_uid = auth.uid();

  update public.benchmark_results
     set level_confirmed = p_level, level_confirmed_at = now()
   where id = p_result;
  if not coalesce(demo, false) then
    update public.children set current_level_id = lvl where id = r.child_id;
  end if;
  return p_level;
end $$;
alter function public.benchmark_confirm_level(uuid, int) owner to postgres;
revoke all on function public.benchmark_confirm_level(uuid, int) from public, anon;
grant execute on function public.benchmark_confirm_level(uuid, int) to authenticated;
