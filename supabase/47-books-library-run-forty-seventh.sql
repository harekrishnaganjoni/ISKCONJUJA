-- Books library for the member portal (reader page: books.html). Run once. Safe to re-run.
-- Members can read published books; only admins can add, change or remove. Texts are loaded from files in Admin > Books.
create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  author text,
  description text,
  source text,
  sort_order int not null default 100,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.book_items (
  id bigint generated always as identity primary key,
  book_id uuid not null references public.books(id) on delete cascade,
  sort_order int not null,
  section text,        -- e.g. "Canto 1 > Chapter 2" (items with the same section are listed together)
  ref text,            -- e.g. "1.2.4" or "Text 4"
  heading text,
  sanskrit text,
  translit text,
  synonyms text,
  translation text,
  purport text,
  body text            -- plain text for books that are not verse by verse
);
create index if not exists book_items_order_idx on public.book_items (book_id, sort_order);
alter table public.books enable row level security;
alter table public.book_items enable row level security;
drop policy if exists "books member read" on public.books;
create policy "books member read" on public.books for select
  using ((published = true and public.is_member()) or public.is_admin());
drop policy if exists "books admin write" on public.books;
create policy "books admin write" on public.books for all
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "book_items member read" on public.book_items;
create policy "book_items member read" on public.book_items for select
  using (exists (select 1 from public.books b where b.id = book_id and ((b.published = true and public.is_member()) or public.is_admin())));
drop policy if exists "book_items admin write" on public.book_items;
create policy "book_items admin write" on public.book_items for all
  using (public.is_admin()) with check (public.is_admin());
