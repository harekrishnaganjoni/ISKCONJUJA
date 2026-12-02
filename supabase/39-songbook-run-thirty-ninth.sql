-- ============================================================
-- ISKCON JUJA: Songs & Prayers for members (run once in the Supabase SQL Editor)
-- REPLACES the earlier version of this file. If you already ran the earlier one, this removes its
-- six items (they held wording that was not from the acaryas) and starts clean.
-- The songs themselves come from your Vaishnava song book through Admin > Songs & prayers > Import.
-- ============================================================
drop table if exists public.songbook cascade;
create table public.songbook (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  section text not null default 'general',      -- pranama | temple | general
  author text,                                   -- exactly as the book gives it
  author_group text,                             -- used to sort and group by author
  official_name text,
  book text,
  note text,
  intro text,
  stanzas jsonb not null default '[]'::jsonb,    -- [{n, text, tr:{en:"..."}}]
  tr_all jsonb,                                  -- {en:"..."} when the translation is given for the whole song
  purport text,
  wfw jsonb,                                     -- word for word, later: [{n, text}]
  body_text text,                                -- for songs typed in by hand (blank line = new stanza)
  translation_text text,                         -- for songs typed in by hand
  temple_order int,
  sort_order int not null default 100,
  source text,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create index songbook_section_idx on public.songbook (section, sort_order);
alter table public.songbook enable row level security;
create policy "songbook member read" on public.songbook for select
  using ((published = true and public.is_member()) or public.is_admin());
create policy "songbook admin write" on public.songbook for all
  using (public.is_admin()) with check (public.is_admin());

drop table if exists public.temple_program cascade;
create table public.temple_program (
  id uuid primary key default gen_random_uuid(),
  sort_order int not null default 100,
  time_text text,                                -- e.g. 4:30 - 5:00 AM
  title text not null,
  steps text,                                    -- one step per line
  song_titles text,                              -- one song title per line, exactly as in the song list
  details text,                                  -- longer text shown folded under the steps (first line starting with # is its title)
  image_url text,                                -- a picture shown inside the details, e.g. images/tilak-marks.jpg
  published boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.temple_program enable row level security;
create policy "program member read" on public.temple_program for select
  using ((published = true and public.is_member()) or public.is_admin());
create policy "program admin write" on public.temple_program for all
  using (public.is_admin()) with check (public.is_admin());
