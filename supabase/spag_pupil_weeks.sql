-- ============================================================================
--  Haaraya: SPaG, a pupil's own spelling week
--
--  Run AFTER spag_practice.sql. Idempotent: safe to run more than once.
--
--  The class week (classrooms.spag_week) stays the default. A teacher can give
--  any pupil their own week instead, from any Year: ahead, behind, or a week
--  missed (Kaha, 7 December 2026). Clearing it puts the pupil back on the class week.
--
--  spag_pupil_weeks: one row per pupil on their own list. Written only through
--  spag_set_pupil_weeks(), which checks the signed-in person is staff for each
--  pupil (or a Haaraya admin). Read by those who may see the pupil.
--  spag_my_week() and spag_child_week() now give the pupil's own week first.
-- ============================================================================

create table if not exists public.spag_pupil_weeks (
  child_id uuid primary key references public.children(id) on delete cascade,
  week_id  text not null check (week_id ~ '^SPL-P[1-6]-W[0-9]{2}$'),
  set_by   uuid references public.users(id) on delete set null,
  set_at   timestamptz not null default now()
);

alter table public.spag_pupil_weeks enable row level security;
drop policy if exists spag_pupil_weeks_read on public.spag_pupil_weeks;
create policy spag_pupil_weeks_read on public.spag_pupil_weeks
  for select to authenticated using ( public.can_see_child(child_id) );
grant select on public.spag_pupil_weeks to authenticated;
-- No insert, update or delete policies: rows change only through spag_set_pupil_weeks().

-- Give pupils their own week (p_week = a week id) or put them back on the class week (p_week empty).
create or replace function public.spag_set_pupil_weeks(p_children uuid[], p_week text)
returns int language plpgsql security definer set search_path to 'public' as $$
declare kid uuid; n int := 0; wk text := nullif(p_week, '');
begin
  if wk is not null and wk !~ '^SPL-P[1-6]-W[0-9]{2}$' then raise exception 'Not a SPaG week'; end if;
  foreach kid in array coalesce(p_children, '{}') loop
    if not (public.gemmanti_is_staff_for(kid) or public.current_user_role() in ('haaraya_admin','admin','staff')) then
      raise exception 'Not allowed to set the spelling week for this pupil';
    end if;
    if wk is null then
      delete from public.spag_pupil_weeks where child_id = kid;
    else
      insert into public.spag_pupil_weeks (child_id, week_id, set_by, set_at)
      values (kid, wk, public.current_user_id(), now())
      on conflict (child_id) do update set week_id = excluded.week_id, set_by = excluded.set_by, set_at = now();
    end if;
    n := n + 1;
  end loop;
  return n;
end $$;
revoke all on function public.spag_set_pupil_weeks(uuid[], text) from public;
grant execute on function public.spag_set_pupil_weeks(uuid[], text) to authenticated;

-- The signed-in pupil's week: their own week if they have one, else their class's.
create or replace function public.spag_my_week()
returns table (child_id uuid, week_id text, class_name text)
language sql stable security definer set search_path to 'public' as $$
  select c.id, coalesce(pw.week_id, cl.spag_week), cl.name
    from public.children c
    left join public.spag_pupil_weeks pw on pw.child_id = c.id
    left join public.classroom_children cc on cc.child_id = c.id
    left join public.classrooms cl on cl.id = cc.classroom_id
   where c.pupil_user_id is not null and c.pupil_user_id = public.current_user_id()
   order by (coalesce(pw.week_id, cl.spag_week) is null), cl.created_at desc
   limit 1
$$;
grant execute on function public.spag_my_week() to authenticated;

-- A child's week for anyone who may see the child: their own week first, else their class's.
create or replace function public.spag_child_week(p_child uuid)
returns text language sql stable security definer set search_path to 'public' as $$
  select coalesce(
    (select pw.week_id from public.spag_pupil_weeks pw where pw.child_id = p_child and public.can_see_child(p_child)),
    (select cl.spag_week
       from public.classroom_children cc join public.classrooms cl on cl.id = cc.classroom_id
      where cc.child_id = p_child and public.can_see_child(p_child) and cl.spag_week is not null
      order by cl.created_at desc limit 1))
$$;
grant execute on function public.spag_child_week(uuid) to authenticated;

-- Check it worked. Expect: spag_pupil_weeks_table = 1, set_function = 1
select (select count(*) from information_schema.tables where table_schema = 'public' and table_name = 'spag_pupil_weeks') as spag_pupil_weeks_table,
       (select count(*) from pg_proc where proname = 'spag_set_pupil_weeks') as set_function;
