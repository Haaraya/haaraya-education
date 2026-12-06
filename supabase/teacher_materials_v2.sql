-- ============================================================
-- Haaraya — teacher materials v2 (6 December 2026)
--
-- The showcase book units add six downloads per book to the worksheet and
-- the teacher's lesson guide: Lesson Materials, Home Link Sheet, and the
-- four SPaG sheets (spelling week, spelling homework, grammar week,
-- grammar homework). Each is a PDF in teacher-materials/<book code>/,
-- A4 as <kind>.pdf and US Letter as <kind>-letter.pdf.
-- The SPaG sheets belong to a spelling and grammar block; a copy sits
-- under each book that uses that block.
-- Run after teacher_materials.sql. Safe to run again.
-- ============================================================

-- print_log records every kind of download.
alter table public.print_log drop constraint if exists print_log_paper_check;
alter table public.print_log add constraint print_log_paper_check
  check (paper in ('a4', 'letter', 'ws-pdf', 'tg-pdf', 'lm-pdf', 'hl-pdf', 'sw-pdf', 'shw-pdf', 'gw-pdf', 'ghw-pdf'));

-- Issue a download code for any teacher material.
create or replace function public.issue_material_code(p_book text, p_kind text)
returns jsonb language plpgsql security definer set search_path to 'public' as $$
declare
  v_user uuid := public.current_user_id();
  v_role text := public.current_user_role();
  v_school uuid; v_name text; v_scode text; v_code text; v_paper text; i int;
begin
  if v_user is null then raise exception 'Please sign in to download.'; end if;
  v_paper := case p_kind
    when 'worksheet' then 'ws-pdf' when 'guide' then 'tg-pdf' when 'materials' then 'lm-pdf' when 'homelink' then 'hl-pdf'
    when 'spelling' then 'sw-pdf' when 'spelling-homework' then 'shw-pdf' when 'grammar' then 'gw-pdf' when 'grammar-homework' then 'ghw-pdf'
    else null end;
  if v_paper is null then raise exception 'Unknown material.'; end if;
  if coalesce(p_book, '') = '' then raise exception 'No book chosen.'; end if;
  if v_role = 'haaraya_admin' then
    v_school := null;
  elsif v_role in ('teacher', 'school_admin') then
    select s.id into v_school from public.schools s where s.admin_user_id = v_user limit 1;
    if v_school is null then
      select cl.school_id into v_school from public.classrooms cl where cl.teacher_user_id = v_user limit 1;
    end if;
    if v_school is null then raise exception 'Downloads are for staff of a Haaraya school.'; end if;
  else
    raise exception 'Worksheets and teacher guides are for teachers and school admins.';
  end if;
  select name into v_name from public.schools where id = v_school;
  v_scode := case when v_school is null then 'HAAR' else public.print_school_code(v_school) end;
  for i in 1..6 loop
    v_code := 'HX-' || upper(translate(substr(md5(random()::text || clock_timestamp()::text || i::text), 1, 6), '01', 'XY'));
    begin
      insert into public.print_log (code, school_id, school_code, user_id, book_code, paper)
      values (v_code, v_school, v_scode, v_user, p_book, v_paper);
      exit;
    exception when unique_violation then
      if i = 6 then raise; end if;
    end;
  end loop;
  return jsonb_build_object('code', v_code, 'school_code', v_scode, 'school_name', coalesce(v_name, 'Haaraya Education'));
end $$;
grant execute on function public.issue_material_code(text, text) to authenticated;
