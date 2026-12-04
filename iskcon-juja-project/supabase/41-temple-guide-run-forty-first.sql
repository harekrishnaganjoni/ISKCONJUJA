-- ============================================================
-- Temple program guide v2 (newcomer's guide), added and SHOWN to members straight away. Run after SQL 39 and after importing the songs.
-- Everything that explains or praises (the "why") is quoted word for word from Srila Prabhupada or an ISKCON source, with the source named.
-- The order of the program is the one you described. The TIMES are my draft: correct them in Admin > Temple program.
-- Removes the five hidden draft blocks of SQL 40 (only if still unpublished and unchanged in title), then adds the new blocks, shown to members.
-- Safe to re-run: it adds blocks only if 'Temple etiquette (before you enter)' is not there.
-- ============================================================
delete from public.temple_program where published = false and title in ('Wake up','Mangala arati','Tulasi arati and Guru puja','Honoring prasadam','Gaura arati');
insert into public.temple_program (sort_order, time_text, title, steps, song_titles, details, image_url, published)
select v.* from (values
 (5, 'Any time', 'Temple etiquette (before you enter)', $g$Take off your shoes before entering
Dress modestly
Men and women sit in separate areas
Offer obeisances to Srila Prabhupada first
Behave respectfully in the temple room$g$, null, $g$# Temple etiquette: before you enter

##+ Shoes
> Please remove footwear upon entering any part of the Temple building. Shoe racks are provided.
>— Bhaktivedanta Manor, Visitor Guidelines
> Slippers should not be worn in any areas of the temple where shoes are not allowed.
>— Vaisnava Etiquette Manual, Bhaktivedanta Manor, Dressing/Cleanliness

## Dress
> As with most places of worship, guests are expected to dress modestly.
>— Bhaktivedanta Manor, Visitor Guidelines
> Women: saree (head covered at least in the presence of the Deities and sanyassis).
>— Vaisnava Etiquette Manual, Bhaktivedanta Manor, Dressing Like a Vaisnava
> As far as possible devotees should avoid using any items made of leather, such as shoes, bags, wallets and watchstraps.
>— Vaisnava Etiquette Manual, Bhaktivedanta Manor, General Behaviour

## Men and women
> Ladies and men should sit in separate areas of the Temple room during programmes and classes.
>— Vaisnava Etiquette Manual, Bhaktivedanta Manor, Sitting
> Men and women should dance in separate portions of the temple.
>— Vaisnava Etiquette Manual, Bhaktivedanta Manor, Dancing

## Offering obeisances
> Upon entering the temple, one should first offer obeisances to Srila Prabhupada, keeping him on our left.
>— Vaisnava Etiquette Manual, Bhaktivedanta Manor, Offering Obeisances
> While offering obeisances, first recite your own spiritual master's pranama-mantra, then Srila Prabhupada's.
>— Vaisnava Etiquette Manual, Bhaktivedanta Manor, Offering Obeisances
@song Srila Prabhupada Pranati

## In the temple room
> While sitting one should not expose one's feet to the Deities or point them at the spiritual master, Tulasi-devi etc.
>— Vaisnava Etiquette Manual, Bhaktivedanta Manor, Sitting
> All other talks should be conducted outside the temple room.
>— Vaisnava Etiquette Manual, Bhaktivedanta Manor, Talking
> Everyone should wash hands before touching anything of Kṛṣṇa's.
>— Srila Prabhupada, letter to Nandarani and Krsna Devi, 4 October 1967 (as quoted by HH Bhakti Charu Swami, Temple Room Etiquette)

## Offering flowers
> Flowers, clothes etc. should not be placed on the floor but on a special cloth for this purpose.
>— Vaisnava Etiquette Manual, Bhaktivedanta Manor, Deity Worship
> Only fragrant and uncontaminated flowers should be offered.
>— Vaisnava Etiquette Manual, Bhaktivedanta Manor, Deity Worship

## Everyone is welcome
> Whether you're a new visitor or a regular worshipper, everyone is welcome to take part.
>— Bhaktivedanta Manor, Visitor Guidelines, Plan your visit$g$, null, true),
 (6, 'Any time', 'Words and calls you will hear', $g$Haribol
Prema-dhvani (the "Jaya!" calls)$g$, null, $g$# Words and calls you will hear

##+ Haribol
> Hari bol means "the sound of Hari, or the Lord."
>— Srila Prabhupada, Lecture on CC Adi-lila 7.149-171, San Francisco, 18 March 1967
> That is a shortcut of Hare Kṛṣṇa.
>— Srila Prabhupada, same lecture
> So whenever there was some greeting, Caitanya Mahāprabhu used to answer, raising His hands, "Hari bol."
>— Srila Prabhupada, same lecture

## Prema-dhvani (the calls after kirtana)
> The Prema-Dhvani ("Sounds of love") are glorifications typically called out (in Hindi, by the way) at the end of a kirtana.
>— Jayadvaita Swami, Prema-dhvani
The leader calls each line; everyone answers after it with "Jaya!" The lines, in the order given at the source:
- jaya oṁ viṣṇu-pāda paramahaṁsa parivrājakācārya aṣṭottara-śata śrī śrīmad bhaktisiddhānta sarasvatī gosvāmī prabhupāda kī jaya
- ananta-koṭi vaiṣṇava-vṛnda kī jaya
- nāmācārya śrīla haridāsa ṭhākura kī jaya
- prem-se kaho śrī-kṛṣṇa-caitanya-prabhu-nityānanda śrī-advaita gadādhara śrīvāsādi-gaura-bhakta-vṛnda kī jaya
- śrī śrī rādhā-kṛṣṇa go-gopīnātha śyāma-kuṇḍa rādhā-kuṇḍa giri-govardhana kī jaya
- vṛndāvana-dhāma kī jaya
- navadvīpa-dhāma kī jaya
- yamunā-mayī kī jaya
- gaṅgā-mayī kī jaya
- bhakti-devī kī jaya
- tulasī-devī kī jaya
- samaveta-bhakta-vṛnda kī jaya
- All glories to the assembled devotees! (three times)
> Prabhupada sometimes varied the list.
>— Jayadvaita Swami, Prema-dhvani (the page's own note; our centre's wording may differ)$g$, null, true),
 (10, '3:30 - 4:00 AM (extra, before the temple)', 'Waking up and getting ready', $g$Rise and relieve yourself
Brush your teeth
Bathe
Apply tilak (the tilak mantras are below)
After washing your right hand, wipe the remaining water on your sikha while chanting om vasudevaya namah
Put on clean clothes$g$, null, $g$# Applying Urdhva-pundra-tilaka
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

Sometimes devotees also like to decorate their bodies with the names of the Lord or pictures of the Lord’s feet. For this metal stamps that are purchased in India are used.

## Why rise early
> The first principle is that every devotee must try to rise early in the morning. That is first business.
>— Srila Prabhupada, The Nectar of Devotion lecture, Vrndavana, 13 November 1972
> Everyone who is interested in advancing in Kṛṣṇa consciousness must rise early in the morning, before four.
>— Srila Prabhupada, Lecture on SB 1.2.21, Vrndavana, 1 November 1972
> To rise early in the morning, that is also tapasya.
>— Srila Prabhupada, Lecture on SB 5.5.1, Vrndavana, 23 October 1976$g$, 'images/tilak-marks.jpg', true),
 (20, 'MORNING PROGRAM 4:30 - 5:00 AM', 'Mangala-arati', $g$The conchshell is blown
The curtains of the Deities open and you see the Deities (darshan)
The offerings are made to the Deities in turn (see "The order of the arati")
The mangala-arati song is sung
Srila Prabhupada pranati
Panca-tattva mantra
Hare Krishna maha-mantra
Prema-dhvani (the calls of glorification)
The Narasimha prayer
The curtains close$g$, null, $g$# Mangala-arati: the morning arati

##+ What mangala-arati is and why we attend
> Maṅgala-ārātrika means auspicious beginning of your day.
>— Srila Prabhupada, The Nectar of Devotion lecture, Vrndavana, 13 November 1972
> Maṅgala-ārati means to get up early in the morning, take your bath, and be prepared for the maṅgala-ārati.
>— Srila Prabhupada, Garden Conversation, Aligarh, 9 October 1976
> Morning Aratik may be performed at 4:30 until 5 am.
>— Srila Prabhupada, letter to Jayapataka, Bombay, 26 December 1971

## The conchshell: why it is blown
> Just like we keep conchshell in the Deities' room. Conchshell is considered very pure, transcendental;
>— Srila Prabhupada, Lecture on BG 2.8-12, Los Angeles, 27 November 1968
> The transcendental sound of the conch purifies all who hear it, and announces the start of arati.
>— harekrsna.com, Arati (devotee guide)

##+ The order of the arati, as Srila Prabhupada gave it
> Arati is performed at 1 1/2 hour before sunrise to awaken the Deities. Each offering is made by moving it in 7 big circles, starting at the Lotus Feet of the Lord, and going clockwise round. First of all, burning camphor or ghee (5 fires if possible) is offered in this way, slowly circling them before the Lord. With left hand bell is being rung, and with right hand the offerings are made by circling. Next burning dhupa is offered. Then water is offered in a conchshell. Then a nice handkerchief is offered. Then a nice flower, as a rose. Then the Deities are offered a fan, nice peacock feather fan. And the last item is the blowing of the conch shell three times. Throughout arati there is bell ringing, cymbals, mrdanga, gong, harmonium, etc.
>— Srila Prabhupada, letter to Aniruddha, Los Angeles, 14 November 1968

## When the lamp is brought round to you
> When the lamp is offered to them, devotees pass their hand through the flame and touch it to their head.
>— harekrsna.com, Arati (devotee guide)

##+ The mangala-arati song
@song Samsara Davanala Lidha

## Srila Prabhupada pranati
@song Srila Prabhupada Pranati

## Panca-tattva mantra
> At the beginning of every function in preaching, especially before chanting the Hare Kṛṣṇa mahā-mantra, we must chant the Pañca-tattva's names and offer our respects to them.
>— Srila Prabhupada, Caitanya-caritamrta Adi-lila 8.1, translation and purport (as given at the source, in fragments)
@song Pancatattva Maha-mantra

## The Hare Krsna maha-mantra
@song Hare Krsna Maha-mantra

## Prema-dhvani
The calls of glorification after the kirtana. The full list and their meaning are under "Words and calls you will hear", at the top of this guide.

## Narasimha prayers
> On August 1, 1970, Śrīla Prabhupāda taught the devotees in Los Angeles how to chant the Nṛsiṁha prayers.
>— Jayadvaita Swami, Nrsimha kirtana
@song Namaste Narasimhaya$g$, null, true),
 (30, '5:00 - 5:30 AM', 'Tulasi arati and Siksastakam', $g$Bow down (pranam) to Tulasi-devi
Sing the Tulasi song while she is offered arati
Circumambulate Tulasi-devi
Siksastakam is sung
Then chant the maha-mantra on your beads (japa)$g$, null, $g$# Tulasi arati and Siksastakam

##+ Why we worship Tulasi-devi
> because this Tulasī has very intimate connection with Kṛṣṇa and Viṣṇu, therefore we are worshiping.
>— Srila Prabhupada, Room Conversation, New York, 4 July 1972
> Sri Tulasī is the eternal consort of Krishna, and the most pure devotee
>— Srila Prabhupada, letter to Balai, San Francisco, 22 March 1968
> tulasī-parikramā kara, tulasī-sevana / nirantara kṛṣṇa-nāma kariha kīrtana
>— Caitanya-caritamrta, Madhya-lila 24.261
> All the devotees should pour water at least once in the morning before taking prasadam.
>— Srila Prabhupada, letter to Govinda, Los Angeles, 7 April 1970

##+ The Tulasi song
@song Namo Namah Tulasi Krsna Preyasi

##+ Siksastakam
@song Ceto Darpana Marjanam$g$, null, true),
 (40, '5:30 - 7:00 AM', 'In the Deity room: dressing of the Deities', $g$The curtains stay closed while the Deities are bathed and dressed$g$, null, $g$# In the Deity room after mangala-arati

##+ The dressing of the Deities
> Their Lordships are bathed and dressed in new outfits and jewelry for the day.
>— harekrsna.com, Sringara Arati

## Why the Deity is worshipped
> Therefore for our understanding, He is so merciful, He descends as arcā-mūrti.
>— Srila Prabhupada, Lecture on SB 1.15.27, Los Angeles, 5 December 1973
> It is not that Kṛṣṇa is stone or Kṛṣṇa is wood or Kṛṣṇa is metal. Kṛṣṇa is always Kṛṣṇa.
>— Srila Prabhupada, Lecture on SB 1.8.21, New York, 13 April 1973$g$, null, true),
 (50, '7:00 - 7:30 AM', 'Sringara darshan and Guru-puja', $g$The curtains open for darshan of the dressed Deities
Sringara arati
Guru-puja: the spiritual master is worshipped while the Guru-puja song is sung$g$, null, $g$# Sringara darshan and Guru-puja

##+ Darshan of the dressed Deities
> When the curtain opens, the Deities very kindly give darsana (audience) to the assembled devotees.
>— harekrsna.com, Sringara Arati

##+ Why the spiritual master is worshipped
> Guru is accepted as good as God, sākṣād-dharitvena samasta-śāstraiḥ, in all Vedic literature.
>— Srila Prabhupada, Lecture at World Health Organization, Geneva, 6 June 1974
> The guru should be treated as good as God. This is stated in all the śāstras.
>— Srila Prabhupada, letter to Karandhara, Mayapur, 29 January 1976
> is sung daily in all of the Hare Krishna Temples around the world.
>— theharekrishnamovement.org, Sri Guru Carana Padma (Sri Guru Puja)

##+ The Guru-puja song
@song Sri Guru Carana Padma$g$, null, true),
 (60, '7:30 - 8:30 AM', 'Srimad-Bhagavatam class', $g$Sit and listen to the Bhagavatam class$g$, null, $g$# Srimad-Bhagavatam class

##+ Why we hear the Bhagavatam daily
> By regular attendance in classes on the Bhāgavatam and by rendering of service to the pure devotee, all that is troublesome to the heart is almost completely destroyed, and loving service unto the Personality of Godhead, who is praised with transcendental songs, is established as an irrevocable fact.
>— Srimad-Bhagavatam 1.2.18, translation (as given at the source, in fragments)
> These classes of Bhagavad-gītā and Śrīmad-Bhāgavatam as you are now holding must be continued very rigidly.
>— Srila Prabhupada, letter to Yamuna, Gurudasa, Los Angeles, 16 April 1970$g$, null, true),
 (70, 'About 8:30 AM', 'Breakfast prasadam', $g$Sit in rows for prasadam
Sing the prasadam songs
Honor the prasadam$g$, null, $g$# Honoring prasadam

##+ Why we sing before honoring prasadam
> It is the practice of Vaiṣṇavas while taking prasādam to chant the holy name of Lord Hari at intervals
>— Srila Prabhupada, Caitanya-caritamrta Madhya-lila 11.209, purport (as given at the source, in fragments)
> Prasādam, that is also Kṛṣṇa.
>— Srila Prabhupada, Lecture on BG 4.24, Bombay, 13 April 1974
> We are meant for eating the remnants of foodstuff offered to Kṛṣṇa.
>— Srila Prabhupada, Lecture on BG 1.21-22, London, 18 July 1973

##+ The prasadam songs
@song Sarira Avidya Jala
@song Maha Prasade Govinde$g$, null, true),
 (100, 'EVENING PROGRAM about 6:00 PM', 'Evening Tulasi puja', $g$Bow down (pranam) to Tulasi-devi
Sing the Tulasi song
Circumambulate Tulasi-devi$g$, null, $g$# Evening Tulasi puja

##+ Tulasi-devi
> because this Tulasī has very intimate connection with Kṛṣṇa and Viṣṇu, therefore we are worshiping.
>— Srila Prabhupada, Room Conversation, New York, 4 July 1972

##+ The Tulasi song
@song Namo Namah Tulasi Krsna Preyasi$g$, null, true),
 (110, '6:30 - 7:30 PM', 'Gaura-arati', $g$The conchshell is blown and the curtains open
The offerings are made in turn
The Gaura-arati song is sung with kirtana
Srila Prabhupada pranati, Panca-tattva and maha-mantra
Prema-dhvani$g$, null, $g$# Gaura-arati

##+ What Gaura-arati is
> This Sandhya puja, also called Gaura-arati, is a full arati and kirtana.
>— harekrsna.com, Evening sadhana
> While in Seattle in the fall of 1968, Srila Prabhupada introduced for the first time this song
>— Srila Prabhupada-lilamrta, Volume Two, Gaura-arati (as given at the source, in part)

##+ The order of the arati
The offerings follow the same order as the morning arati. Open "The order of the arati" under Mangala-arati above.

##+ The Gaura-arati song
@song Jaya Jaya Goracander Arotik

## Prema-dhvani
The calls of glorification after the kirtana. See "Words and calls you will hear" at the top of this guide.$g$, null, true),
 (120, 'After Gaura-arati', 'Evening class and reading', $g$Sit and listen to the class or reading$g$, null, $g$# Evening class and reading

##+ What happens
> there is sometimes reading from the Kṛṣṇa Book, and/or singing of bhajans.
>— harekrsna.com, Evening sadhana (as given at the source, in part)
> The evening class is on Bhagavad-gītā.
>— harekrsna.com, Evening sadhana$g$, null, true),
 (130, 'About 9:00 PM', 'Closing of the temple', $g$The Deities are put to rest and darshan closes for the day$g$, null, $g$# Closing of the temple

##+ Sayana seva
> Finally is Sayana seva, about 9:00, when darsana closes for the day.
>— harekrsna.com, Evening sadhana$g$, null, true),
 (140, 'Sundays', 'The Sunday Love Feast', $g$Kirtan
Class
Prasadam$g$, null, $g$# The Sunday Love Feast

##+ What it is
> In every center of our institution, ISKCON, we have arranged for a love feast every Sunday
>— Srila Prabhupada, Caitanya-caritamrta Adi-lila 9.50, purport (as given at the source, in part)
> So if you simply come by taking part in this feasting festival, you'll be infected with Kṛṣṇa consciousness.
>— Srila Prabhupada, Sunday Feast lecture, Los Angeles, 19 January 1969$g$, null, true)
) as v(sort_order,time_text,title,steps,song_titles,details,image_url,published)
where not exists (select 1 from public.temple_program where title = 'Temple etiquette (before you enter)');

-- If an earlier run of this file left these blocks hidden, show them now.
update public.temple_program set published = true where sort_order in (5,6,10,20,30,40,50,60,70,100,110,120,130,140) and published = false;
