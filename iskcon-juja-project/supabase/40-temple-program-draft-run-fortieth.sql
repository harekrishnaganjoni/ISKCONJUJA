-- ============================================================
-- Temple program guide: a DRAFT, added HIDDEN. Run after SQL 39 and after importing the songs.
-- The times and steps are my draft of the usual ISKCON day, written by me, NOT from the acaryas:
-- please correct them for our centre in Admin > Temple program. The tilak mantras are the text you gave me, unchanged. Tick
-- "Show to members" on each block when it is right. The songs linked under each block come from
-- your song book (the book itself names Mangala Arati, Tulasi Arati and Guru Puja).
-- Safe to re-run: it only adds blocks if the guide is empty.
-- ============================================================
insert into public.temple_program (sort_order, time_text, title, steps, song_titles, details, image_url, published)
select v.* from (values
 (10, '3:30 - 4:00 AM', 'Wake up',
  E'Rise and relieve yourself\nBrush your teeth\nBathe\nApply tilak (the tilak mantras are below)\nAfter washing your right hand, wipe the remaining water on your sikha while chanting om vasudevaya namah\nPut on clean clothes',
  null, $tk$# Applying Urdhva-pundra-tilaka
Chant the following verses while rubbing gopi-candana in your right palm; then, while applying tilaka and clearing the middle space, chant the name of the appropriate form of the Lord.

om kesavaya namah – forehead
om narayanaya namah – navel
om madhavaya namah – chest
om govindaya namah – hollow of the neck
om visnave namah – right abdomen
om madhusudanaya namah – right arm
om trivikramaya namah – right shoulder
om vamanaya namah – left abdomen
om sridharaya namah – left arm
om hrsikesaya namah – left shoulder
om padmanabhaya namah – upper back
om damodaraya namah – lower back

Alternatively, chant the verses given below one line at a time while applying the tilaka to the indicated places on your body. After each line of the verse, while clearing the space in the middle (where the Lord resides), chant the name of the appropriate form of the Lord. (Example: Chant lalate kesavam dhyayen and apply tilaka to your forehead; then chant om kesavaya namah and clear the space in the middle)

| When applying Tilak | When clearing centre | Position on body
| lalate kesavam dhyayen | om kesavaya namah | forehead
| narayanam athodare | om narayanaya namah | stomach
| vaksah-sthale madhavam | om madhavaya namah | chest
| govindam kantha-kupake | om govindaya namah | hollow of the throat
| visnum ca daksine kaksau | om visnave namah | right side
| bahau ca madhusudanam | om madhusudanaya namah | right upper arm
| trivikramam kandhare tu | om trivikramaya namah | right shoulder
| vamanam vama-parsvake | om vamanaya namah | left side
| sridharam vama-bahau tu | om sridharaya namah | left upper arm
| hrsikesam tu kandhare | om hrsikesaya namah | left shoulder
| prsthe ca padmanabham ca | om padmanabhaya namah | upper back
| katyam damodaram nyaset | om damodaraya namah | lower back

When one marks the forehead with tilaka, he must remember Kesava. When one marks the lower abdomen, he must remember Narayana. For the chest, one should remember Madhava, and when marking the hollow of the neck one should remember Govinda. Lord Visnu should be remembered while marking the right side of the belly, and Madhusudana should be remembered when marking the right arm. Trivikrama should be remembered when marking the right shoulder, and Vamana should be remembered when marking the left side of the belly. Sridhara should be remembered while marking the left arm, and Hrsikesa should be remembered when marking the left shoulder. Padmanabha and Damodara should be remembered when marking the back. [Caitanya-caritamrta, Madhya 20.202, purport]

The sikha area is not marked with tilaka; rather, after washing the right hand, wipe the remaining water on your sikha while chanting om vasudevaya namah.

Sometimes devotees also like to decorate their bodies with the names of the Lord or pictures of the Lord’s feet. For this metal stamps that are purchased in India are used.$tk$, 'images/tilak-marks.jpg', false),
 (20, '4:30 - 5:00 AM', 'Mangala arati',
  E'The curtains of the Deities are opened\nSing the prayers below',
  E'Samsara Davanala Lidha\nNamaste Narasimhaya', null, null, false),
 (30, '7:00 - 7:30 AM', 'Tulasi arati and Guru puja',
  E'Offer arati to Tulasi Devi and sing\nWorship the spiritual master and sing',
  E'Namo Namah Tulasi Krsna Preyasi\nSri Guru Carana Padma', null, null, false),
 (40, 'Meal times', 'Honoring prasadam',
  E'Sing the prasadam songs before honoring prasadam',
  E'Sarira Avidya Jala\nEk Din Santipure', null, null, false),
 (50, '6:30 - 7:30 PM', 'Gaura arati',
  E'Sing the Gaura arati',
  E'Jaya Jaya Goracander Arotik', null, null, false)
) as v(sort_order,time_text,title,steps,song_titles,details,image_url,published)
where not exists (select 1 from public.temple_program);
