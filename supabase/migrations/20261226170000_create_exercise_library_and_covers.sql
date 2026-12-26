-- Shared Zura exercise library and professional-only cover uploads.
create table if not exists public.exercise_library (
  slug text primary key check (char_length(trim(slug)) > 0),
  data jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid not null references auth.users(id) on delete restrict
);

alter table public.exercise_library enable row level security;

grant select on public.exercise_library to authenticated;
grant insert, update, delete on public.exercise_library to authenticated;

drop policy if exists "Authenticated users can view exercise library" on public.exercise_library;
create policy "Authenticated users can view exercise library"
on public.exercise_library for select to authenticated
using (true);

drop policy if exists "Professionals can insert exercise library" on public.exercise_library;
create policy "Professionals can insert exercise library"
on public.exercise_library for insert to authenticated
with check (
  updated_by = (select auth.uid())
  and exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'professional'
  )
);

drop policy if exists "Professionals can update exercise library" on public.exercise_library;
create policy "Professionals can update exercise library"
on public.exercise_library for update to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'professional'
  )
)
with check (
  updated_by = (select auth.uid())
  and exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'professional'
  )
);

drop policy if exists "Professionals can delete exercise library" on public.exercise_library;
create policy "Professionals can delete exercise library"
on public.exercise_library for delete to authenticated
using (
  exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'professional'
  )
);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'exercise-covers',
  'exercise-covers',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Professionals can upload exercise covers" on storage.objects;
create policy "Professionals can upload exercise covers"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'exercise-covers'
  and exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'professional'
  )
);

drop policy if exists "Professionals can delete exercise covers" on storage.objects;
create policy "Professionals can delete exercise covers"
on storage.objects for delete to authenticated
using (
  bucket_id = 'exercise-covers'
  and exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'professional'
  )
);
