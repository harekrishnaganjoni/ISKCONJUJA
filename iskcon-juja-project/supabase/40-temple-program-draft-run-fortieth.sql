-- ============================================================
-- Temple program guide: a DRAFT, added HIDDEN. Run after SQL 39 and after importing the songs.
-- The times and steps are my draft of the usual ISKCON day, written by me, NOT from the acaryas:
-- please correct them for our centre in Admin > Temple program, add the tilak mantras, and tick
-- "Show to members" on each block when it is right. The songs linked under each block come from
-- your song book (the book itself names Mangala Arati, Tulasi Arati and Guru Puja).
-- Safe to re-run: it only adds blocks if the guide is empty.
-- ============================================================
insert into public.temple_program (sort_order, time_text, title, steps, song_titles, published)
select v.* from (values
 (10, '3:30 - 4:00 AM', 'Wake up',
  E'Rise and relieve yourself\nBrush your teeth\nBathe\nApply tilak (tilak mantras: to be added)\nPut on clean clothes',
  null, false),
 (20, '4:30 - 5:00 AM', 'Mangala arati',
  E'The curtains of the Deities are opened\nSing the prayers below',
  E'Samsara Davanala Lidha\nNamaste Narasimhaya', false),
 (30, '7:00 - 7:30 AM', 'Tulasi arati and Guru puja',
  E'Offer arati to Tulasi Devi and sing\nWorship the spiritual master and sing',
  E'Namo Namah Tulasi Krsna Preyasi\nSri Guru Carana Padma', false),
 (40, 'Meal times', 'Honoring prasadam',
  E'Sing the prasadam songs before honoring prasadam',
  E'Sarira Avidya Jala\nEk Din Santipure', false),
 (50, '6:30 - 7:30 PM', 'Gaura arati',
  E'Sing the Gaura arati',
  E'Jaya Jaya Goracander Arotik', false)
) as v(sort_order,time_text,title,steps,song_titles,published)
where not exists (select 1 from public.temple_program);
