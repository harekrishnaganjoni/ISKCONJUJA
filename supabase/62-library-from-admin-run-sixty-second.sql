-- 62: the library from the admin portal: book covers, and books added there. Safe to run twice.
create table if not exists public.library_books (
  slug text primary key check (slug ~ '^[a-z0-9][a-z0-9-]{1,80}$'),
  cover text,
  book jsonb,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.library_books enable row level security;
revoke all on public.library_books from anon;
grant select, insert, update, delete on public.library_books to authenticated;
drop policy if exists "members read library" on public.library_books;
create policy "members read library" on public.library_books for select to authenticated using ((published and public.is_member()) or public.is_admin());
drop policy if exists "admins change library" on public.library_books;
create policy "admins change library" on public.library_books for all to authenticated using (public.is_admin()) with check (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('library', 'library', true, 10485760, array['application/json', 'image/webp', 'image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
drop policy if exists "admins add library files" on storage.objects;
create policy "admins add library files" on storage.objects for insert to authenticated with check (bucket_id = 'library' and public.is_admin());
drop policy if exists "admins change library files" on storage.objects;
create policy "admins change library files" on storage.objects for update to authenticated using (bucket_id = 'library' and public.is_admin()) with check (bucket_id = 'library' and public.is_admin());
drop policy if exists "admins remove library files" on storage.objects;
create policy "admins remove library files" on storage.objects for delete to authenticated using (bucket_id = 'library' and public.is_admin());
drop policy if exists "admins list library files" on storage.objects;
create policy "admins list library files" on storage.objects for select to authenticated using (bucket_id = 'library' and public.is_admin());
notify pgrst, 'reload schema';
select 'library ready' as result;
