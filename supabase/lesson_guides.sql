-- ============================================================
-- Haaraya — lesson teacher guides for all 469 books (Gemmanti Teach page)
--
-- One row per book: the teaching fields of the lesson guide as JSON, in
-- the same shape as gemmanti/learn/guides.js (internal and production
-- fields left out). Source: HAARAYA_{SOUNDABLES,HAFWAS,TAFIYA}_TEACHER_
-- GUIDE_L1_L12_v1_0.csv (the 25 July copies).
--
-- Nobody reads the table directly. Two functions serve it, and both
-- check that the caller is a Haaraya admin, or a teacher or school admin
-- at a school with Gemmanti on an active or trial subscription.
-- ============================================================
create table if not exists public.lesson_guides (
  book_code     text primary key,
  family        text not null check (family in ('Soundables', 'Hafwas', 'Tafiya')),
  guide         jsonb not null,
  guide_version text not null default 'v1_0',
  updated_at    timestamptz not null default now()
);
alter table public.lesson_guides enable row level security;
-- No policies: the table is reached only through the functions below.
revoke all on public.lesson_guides from anon, authenticated;
-- The loader (service role) writes the rows.
grant select, insert, update, delete on public.lesson_guides to service_role;

-- May the signed-in person use Gemmanti's teaching material?
create or replace function public.gemmanti_can_teach()
returns boolean
language sql stable security definer set search_path = public as $$
  select case
    when public.current_user_role() = 'haaraya_admin' then true
    when public.current_user_role() in ('teacher', 'school_admin') then exists (
      select 1 from public.schools s
      where public.gemmanti_school_enabled(s.id)
        and (s.admin_user_id = public.current_user_id()
             or exists (select 1 from public.classrooms cl
                        where cl.school_id = s.id and cl.teacher_user_id = public.current_user_id()))
    )
    else false
  end
$$;

-- The list of lessons: one small row per book, for the Teach page.
-- Title, strand, level and page count come from the books tables; the
-- focus is the new element, or the teaching focus for review books.
-- has_worksheet / has_guide_pdf say whether the PDFs exist, so the page
-- shows download buttons only where there is something to download.
create or replace function public.gemmanti_guide_index()
returns table (book_code text, title text, strand text, level int, focus text, family text, pages int, has_worksheet boolean, has_guide_pdf boolean)
language sql stable security definer set search_path = public, storage as $$
  select g.book_code,
         coalesce(b.title, g.guide->>'book_title'),
         coalesce(b.strand, g.guide->>'strand'),
         nullif(regexp_replace(coalesce(b.level, g.guide->>'level_code', ''), '\D', '', 'g'), '')::int,
         case when coalesce(g.guide->>'new_element', '') = '' or (g.guide->>'new_element') ilike 'none%'
              then g.guide->>'teaching_focus' else g.guide->>'new_element' end,
         g.family,
         (select count(*)::int from public.book_pages p where p.book_id = b.id),
         exists (select 1 from storage.objects o where o.bucket_id = 'teacher-materials' and o.name = g.book_code || '/worksheet.pdf'),
         exists (select 1 from storage.objects o where o.bucket_id = 'teacher-materials' and o.name = g.book_code || '/guide.pdf')
  from public.lesson_guides g
  left join public.books b on b.book_code = g.book_code
  where public.gemmanti_can_teach()
  order by 4, 1
$$;

-- One whole lesson guide.
create or replace function public.gemmanti_guide(p_book text)
returns jsonb
language sql stable security definer set search_path = public as $$
  select g.guide from public.lesson_guides g
  where g.book_code = p_book and public.gemmanti_can_teach()
$$;

alter function public.gemmanti_can_teach()    owner to postgres;
alter function public.gemmanti_guide_index()  owner to postgres;
alter function public.gemmanti_guide(text)    owner to postgres;
revoke all on function public.gemmanti_guide_index() from public, anon;
revoke all on function public.gemmanti_guide(text)    from public, anon;
grant execute on function public.gemmanti_can_teach()   to authenticated;
grant execute on function public.gemmanti_guide_index() to authenticated;
grant execute on function public.gemmanti_guide(text)   to authenticated;
