-- ============================================================================
--  Haaraya: SPaG practice
--
--  Run AFTER gemmanti_library_switch.sql. Idempotent: safe to run more than once.
--
--  classrooms.spag_week: the SPaG week the class teacher has set as "this week's
--  spelling" (a week id such as SPL-P3-W14). Empty until the teacher sets it.
--  The existing classroom rules already let the class teacher or school admin
--  change it, as they do for show_scores.
--
--  spag_practice: one row per game a pupil finishes. Written only through
--  spag_save_practice(), which checks the pupil is the signed-in pupil or that
--  the signed-in person is staff for that pupil. Read by the pupil's teacher and
--  school admin, and by the pupil.
-- ============================================================================

alter table public.classrooms
  add column if not exists spag_week text check (spag_week is null or spag_week ~ '^SPL-P[1-6]-W[0-9]{2}$');

create table if not exists public.spag_practice (
  id         bigint generated always as identity primary key,
  child_id   uuid not null references public.children(id) on delete cascade,
  week_id    text not null check (week_id ~ '^SPL-P[1-6]-W[0-9]{2}$'),
  game       text not null check (game in ('lscwc','listen','gap','choose','dict')),
  score      int  not null check (score >= 0),
  total      int  not null check (total > 0 and score <= total),
  created_at timestamptz not null default now()
);
create index if not exists spag_practice_child_week on public.spag_practice (child_id, week_id);

alter table public.spag_practice enable row level security;
drop policy if exists spag_practice_read on public.spag_practice;
create policy spag_practice_read on public.spag_practice
  for select to authenticated using ( public.can_see_child(child_id) );
grant select on public.spag_practice to authenticated;
-- No insert, update or delete policies: rows are added only by spag_save_practice().

-- The signed-in pupil's child record and their class's SPaG week.
create or replace function public.spag_my_week()
returns table (child_id uuid, week_id text, class_name text)
language sql stable security definer set search_path to 'public' as $$
  select c.id, cl.spag_week, cl.name
    from public.children c
    left join public.classroom_children cc on cc.child_id = c.id
    left join public.classrooms cl on cl.id = cc.classroom_id
   where c.pupil_user_id is not null and c.pupil_user_id = public.current_user_id()
   order by (cl.spag_week is null), cl.created_at desc
   limit 1
$$;
grant execute on function public.spag_my_week() to authenticated;

-- Save one finished game. p_child may be null for a signed-in pupil (their own record).
create or replace function public.spag_save_practice(p_child uuid, p_week text, p_game text, p_score int, p_total int)
returns bigint language plpgsql security definer set search_path to 'public' as $$
declare
  kid uuid := p_child;
  new_id bigint;
begin
  if kid is null then
    select c.id into kid from public.children c
     where c.pupil_user_id is not null and c.pupil_user_id = public.current_user_id() limit 1;
  end if;
  if kid is null then raise exception 'No pupil record for this sign-in'; end if;
  if not (
       exists (select 1 from public.children c where c.id = kid and c.pupil_user_id = public.current_user_id())
       or public.gemmanti_is_staff_for(kid)
     ) then
    raise exception 'Not allowed to save practice for this pupil';
  end if;
  insert into public.spag_practice (child_id, week_id, game, score, total)
  values (kid, p_week, p_game, p_score, p_total) returning id into new_id;
  return new_id;
end $$;
revoke all on function public.spag_save_practice(uuid, text, text, int, int) from public;
grant execute on function public.spag_save_practice(uuid, text, text, int, int) to authenticated;

-- Check it worked. Expect: spag_week_column = 1, spag_practice_table = 1
select (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'classrooms' and column_name = 'spag_week') as spag_week_column,
       (select count(*) from information_schema.tables where table_schema = 'public' and table_name = 'spag_practice') as spag_practice_table;
