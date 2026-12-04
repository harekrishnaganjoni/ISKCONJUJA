-- ============================================================
-- Temple guide update: (1) a new block "The seven aratis of the day" (shown to members), (2) things that happen at the same time are shown side by side
-- (mangala-arati: offerings | song; morning: Deities dressed | japa in the temple room).
-- Run after SQL 41. Safe to re-run. Blocks you have edited by hand are only touched where the original marker text is still there.
-- Every explanation is a quotation with its source; the times in the tables are those of ISKCON Bangalore and Bhaktivedanta Manor, as published by them.
-- ============================================================
insert into public.temple_program (sort_order, time_text, title, steps, song_titles, details, image_url, published)
select 7, 'Through the day', 'The seven aratis of the day',
$g$Mangala arati (early morning)
Sringara / Guru-puja (morning)
Raja-bhoga (noon)
Dhupa (afternoon)
Sandhya / Gaura arati (evening)
Shayana (night)
The Deities are also offered arati at other times of the day, see the tables below$g$, null,
$g$# The aratis through the day
Arati is the ceremony in which the Deities are offered light, incense, water, flower and fans. Several are offered each day. Some are "full" aratis and some are shorter.
> There are various arati ceremonies with different names during the day.
>— ISKCON Educational Services, "The Arati Ceremony" (House of Harinama)

##+ How many full aratis, as Srila Prabhupada said
> Three main: maṅgala-ārati, bhoga-ārati and sandhya-ārati.
>— Srila Prabhupada, Room Conversation, Japan, 22 April 1972
> Then you can offer śayana-ārati before going to bed.
>— Srila Prabhupada, Room Conversation, Japan, 22 April 1972
> Three must be, and four also, four, full āratis.
>— Srila Prabhupada, Room Conversation, Japan, 22 April 1972

##+ The daily schedule at ISKCON Bangalore
| Time | Arati
| 4:30 am | Mangala Arati
| 5:00 am | Sri Narasimha Arati
| 7:15 am | Shringara Darshana Arati and Guru Puja
| 12:30 pm | Rajbhog Arati
| 4:15 pm | Dhupa Arati
| 7:00 pm | Sandhya Arati
| 8:15 pm | Shayana Arati
Source: ISKCON Bangalore, Temple schedule (iskconbangalore.org/temple-schedule). The times at our centre may differ.

## The daily schedule at Bhaktivedanta Manor (UK)
| Time | Arati | Full or partial
| 4.30 am | Mangala arati | full
| 7.00 am | Sundara arati | partial
| 8.15 am | Dhoopa arati | partial
| 12.30 pm | Raja Bhoga arati | full
| 4.20 pm | Dhoopa arati | partial
| 7.00 pm | Sandhya arati | full
| 9.00 pm | Shringara arati | partial
Source: ISKCON Educational Services, "The Arati Ceremony" (the Manor's schedule).

## What each arati is
> Maṅgala-ārātrika means auspicious beginning of your day.
>— Srila Prabhupada, The Nectar of Devotion lecture, Vrndavana, 13 November 1972
> Their Lordships are bathed and dressed in new outfits and jewelry for the day.
>— harekrsna.com, Sringara Arati
The other aratis are being added. To add or correct any, an admin can use Edit.$g$, null, true
where not exists (select 1 from public.temple_program where title = 'The seven aratis of the day');

-- Side by side: mangala-arati (the offerings in front of the Deities, while everyone sings)
update public.temple_program set details = replace(details, '##+ The order of the arati, as Srila Prabhupada gave it',
$g$## At the same time: the offerings and the singing
@both
@left In front of the Deities
The items are offered to the Deities one after another, as Srila Prabhupada's arati instructions list them: incense, the ghee lamp, the camphor lamp, the small conch with water, a flower, a cloth and the fans.
@right In the temple room
Everyone sings the mangala-arati song (below) and chants. When the lamp is brought round to you, pass your hand through the flame and touch it to your head.
@endboth

##+ The order of the arati, as Srila Prabhupada gave it$g$)
where title = 'Mangala-arati' and details like '%##+ The order of the arati, as Srila Prabhupada gave it%' and details not like '%@both%';

-- Side by side: the Deity room and the temple room after mangala-arati
update public.temple_program set details = replace(details, '##+ The dressing of the Deities',
$g$##+ At the same time: behind the curtains and in the temple room
@both
@left Behind the curtains
> Their Lordships are bathed and dressed in new outfits and jewelry for the day.
>— harekrsna.com, Sringara Arati
@right In the temple room
Devotees chant the maha-mantra on their beads (japa), as in the previous block.
@endboth

## The dressing of the Deities$g$)
where title = 'In the Deity room: dressing of the Deities' and details like '%##+ The dressing of the Deities%' and details not like '%@both%';
