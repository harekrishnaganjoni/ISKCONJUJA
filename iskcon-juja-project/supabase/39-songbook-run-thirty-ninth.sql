-- ============================================================
-- ISKCON JUJA: Songs & Prayers for members (run once in the Supabase SQL Editor; safe to re-run)
-- A members-only page (songbook.html). Admin adds / edits / hides songs in Admin > Songs & prayers.
-- Seeded with a few standard mantras (Sanskrit only, plain spelling). Songs and prayers with
-- translations are added by the owner from his own texts.
-- ============================================================
create table if not exists public.songbook (
  id uuid primary key default gen_random_uuid(),
  category text not null default 'Songs',
  title text not null,
  body text not null,
  meaning text,
  source text,
  sort_order int not null default 100,
  published boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.songbook enable row level security;
drop policy if exists "songbook member read" on public.songbook;
create policy "songbook member read" on public.songbook for select
  using ((published = true and public.is_member()) or public.is_admin());
drop policy if exists "songbook admin write" on public.songbook;
create policy "songbook admin write" on public.songbook for all
  using (public.is_admin()) with check (public.is_admin());

insert into public.songbook (category, title, body, meaning, source, sort_order)
select v.* from (values
 ('Mantras','Hare Krishna maha-mantra',
  E'Hare Krishna Hare Krishna\nKrishna Krishna Hare Hare\nHare Rama Hare Rama\nRama Rama Hare Hare',
  'A call to the Lord and His energy: "O Lord, O energy of the Lord, please engage me in Your service."','Kali-santarana Upanishad',10),
 ('Mantras','Panca-tattva mantra',
  E'(jaya) sri-krsna-caitanya\nprabhu nityananda\nsri-advaita gadadhara\nsrivasadi-gaura-bhakta-vrnda',
  'Glories to Sri Krishna Caitanya, Prabhu Nityananda, Sri Advaita, Gadadhara, Srivasa and all the devotees of Lord Gauranga. Chant this before the maha-mantra.',NULL,20),
 ('Prayers','Sri Guru pranama (to the spiritual master)',
  E'om ajnana-timirandhasya\njnananjana-salakaya\ncaksur unmilitam yena\ntasmai sri-gurave namah',
  'I offer my respects to my spiritual master, who opened my eyes, blinded by ignorance, with the torch of knowledge.',NULL,30),
 ('Prayers','Srila Prabhupada pranama',
  E'nama om visnu-padaya krsna-presthaya bhu-tale\nsrimate bhaktivedanta-svamin iti namine\n\nnamas te sarasvate deve\ngaura-vani-pracarine\nnirvisesa-sunyavadi-\npascatya-desa-tarine',
  'I offer my respects to Srila A.C. Bhaktivedanta Swami Prabhupada, who is very dear to Lord Krishna, having taken shelter at His lotus feet. Our respectful obeisances to you, O spiritual master, servant of Sarasvati Gosvami. You are kindly preaching the message of Lord Caitanyadeva and delivering the Western countries, which are filled with impersonalism and voidism.',NULL,40),
 ('Prayers','Sri Gauranga pranama',
  E'namo maha-vadanyaya\nkrsna-prema-pradaya te\nkrsnaya krsna-caitanya-\nnamne gaura-tvise namah',
  'I offer my respects to Lord Caitanya, the most munificent incarnation, who is Krishna Himself and freely gives pure love of Krishna.',NULL,50),
 ('Prayers','Tulasi pranama',
  E'vrndayai tulasi-devyai\npriyayai kesavasya ca\nkrsna-bhakti-prade devi\nsatyavatyai namo namah',
  'I offer my repeated respects to Vrinda, Tulasi Devi, who is very dear to Lord Krishna and bestows devotion to Him.',NULL,60)
) as v(category,title,body,meaning,source,sort_order)
where not exists (select 1 from public.songbook limit 1);
