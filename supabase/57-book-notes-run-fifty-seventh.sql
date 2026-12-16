-- ============================================================
-- ISKCON JUJA: personal notes in the Books reader (run once in the Supabase SQL Editor; safe to re-run)
-- Each member's notes are private: only the person who wrote a note can read, change or delete it (not even admins).
-- ============================================================
create table if not exists public.book_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  book_slug text not null,
  book_title text,
  section_idx int not null default 0,
  section_name text,
  item_idx int not null default 0,
  ref text,
  snip text,
  quote text,
  note text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.book_notes add column if not exists hl jsonb not null default '[]'::jsonb;   -- words highlighted in the text and tied to the note
create index if not exists book_notes_user_idx on public.book_notes (user_id, created_at desc);
alter table public.book_notes enable row level security;
drop policy if exists book_notes_own_select on public.book_notes;
drop policy if exists book_notes_own_insert on public.book_notes;
drop policy if exists book_notes_own_update on public.book_notes;
drop policy if exists book_notes_own_delete on public.book_notes;
create policy book_notes_own_select on public.book_notes for select to authenticated using (user_id = auth.uid());
create policy book_notes_own_insert on public.book_notes for insert to authenticated with check (user_id = auth.uid());
create policy book_notes_own_update on public.book_notes for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy book_notes_own_delete on public.book_notes for delete to authenticated using (user_id = auth.uid());
grant select, insert, update, delete on public.book_notes to authenticated;
