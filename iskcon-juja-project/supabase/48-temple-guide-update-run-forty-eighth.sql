-- SQL 48: guide rewrite (General label, one opening note, purpose of arati and the table of aratis, Tulasi arati split, Siksastakam block, songs followed by Prabhupada pranati / Pancatattva / maha-mantra).
-- Run after SQL 47. REPLACES the text of most guide blocks: if you edited any block in Admin, copy your edits first. Safe to re-run.
begin;
update public.songbook set stanzas = stanzas - 1 where title = $v48$Śrī Tulasī-praṇāma$v48$ and jsonb_array_length(stanzas) > 1;
insert into public.songbook (title,section,author_group,stanzas,temple_order,sort_order,source,published) select $v48$Śrī Tulasī-pradakṣiṇa-mantra$v48$,'pranama','Pranama mantras',$v48$[{"n": "1", "text": "yāni kāni ca pāpāni brahma-hatyādikāni ca\ntāni tāni praṇaśyanti pradakṣiṇaḥ pade pade", "tr": {"en": "“Those who circumambulate Śrīmatī Tulasī-devī step by step destroy whatever sins they have committed, even the killing of a brāhmaṇa.”"}}]$v48$::jsonb,10,10,'Given by the temple (as supplied by the owner)',true where not exists (select 1 from public.songbook where title=$v48$Śrī Tulasī-pradakṣiṇa-mantra$v48$);
delete from public.temple_program where title in ($v48$Words and calls you will hear$v48$,$v48$The Sunday Love Feast$v48$,$v48$In the Deity room: dressing of the Deities$v48$);
update public.temple_program set title=$v48$How to use this guide$v48$, details=$v48$# How to use this guide

Temples differ in their times and in how they do things. Generally, Tulasi arati happens after Mangala-arati and the Narasimha prayer, once the curtains have closed. Sometimes the Mangala-arati time may vary, or someone may be improvising their own at home. This guide is meant to be complete for either case: follow the steps in order, and leave out what your place does not have. Not every temple does every item below, or in the same way. It is still good to know them all.

Where to start: if you are new, read "Temple etiquette (before you enter)". For the morning, begin at "Mangala-arati". For the evening, begin at "Evening Tulasi puja". Prema-dhvani, which comes after programs and kirtans, has its own block.
$v48$, steps=$v48$$v48$, time_text=$v48$General$v48$, published=true where title=$v48$How to use this guide$v48$;
update public.temple_program set title=$v48$Temple etiquette (before you enter)$v48$, details=$v48$# Temple etiquette: before you enter

##+ Shoes
Please remove footwear upon entering any part of the Temple building. Shoe racks are provided.

Slippers should not be worn in any areas of the temple where shoes are not allowed.

## Dress
As with most places of worship, guests are expected to dress modestly.

Women: saree (head covered at least in the presence of the Deities and sanyassis).

As far as possible devotees should avoid using any items made of leather, such as shoes, bags, wallets and watchstraps.

## Men and women
Ladies and men should sit in separate areas of the Temple room during programmes and classes.

Men and women should dance in separate portions of the temple.

## Offering obeisances
When you enter the temple room, first offer obeisances (bow down) to Srila Prabhupada.
If you have a spiritual master, first recite his pranama-mantra, then Srila Prabhupada's.
@song Srila Prabhupada Pranati

## In the temple room
While sitting one should not expose one's feet to the Deities or point them at the spiritual master, Tulasi-devi etc.

All other talks should be conducted outside the temple room.

> Everyone should wash hands before touching anything of Kṛṣṇa's.
>— Srila Prabhupada, letter to Nandarani and Krsna Devi, 4 October 1967 (as quoted by HH Bhakti Charu Swami, Temple Room Etiquette)

## Offering flowers
Flowers, clothes etc. should not be placed on the floor but on a special cloth for this purpose.

Only fragrant and uncontaminated flowers should be offered.

## Everyone is welcome
Whether you're a new visitor or a regular worshipper, everyone is welcome to take part.

##+ If you are unsure
Follow what the senior devotees do, or ask them for directions and guidance. Every temple has its own customs, and the devotees will be glad to help.
$v48$, time_text=$v48$General$v48$, published=true where title=$v48$Temple etiquette (before you enter)$v48$;
update public.temple_program set title=$v48$The seven aratis of the day$v48$, details=$v48$# The aratis of the day

##+ The purpose of arati
- We see the Lord as a Person, the Supreme Person.
- Our position is that of His servants.
- Serving Him personally builds our relationship with Him. It is also practice for the spiritual world.
- In His mercy the Lord takes the form of stone, wood and so on, so that He can accept our service.
- Serving the Deity calms our restlessness and keeps us thinking about the Lord.
- Since the Deity is the Lord Himself, He performs all activities (waking up, taking His bath, eating, sleeping, dressing, giving darshan and so on), with our help as His servants.
- We offer the best, out of love, and to keep ourselves engaged.
- The process is given in the scriptures, so that we do not speculate. It is also flexible, according to our ability.
> You can train up your mind if you simply keep your mind on the lotus feet of Kṛṣṇa.
>— Srila Prabhupada, Lecture on SB 3.26.31, Bombay, 8 January 1975
> Maṅgala-ārātrika means auspicious beginning of your day.
>— Srila Prabhupada, The Nectar of Devotion lecture, Vrndavana, 13 November 1972

##+ How many full aratis, as Srila Prabhupada said
> Three main: maṅgala-ārati, bhoga-ārati and sandhya-ārati.
>— Srila Prabhupada, Room Conversation, Japan, 22 April 1972
> Then you can offer śayana-ārati before going to bed.
>— Srila Prabhupada, Room Conversation, Japan, 22 April 1972
> Three must be, and four also, four, full āratis.
>— Srila Prabhupada, Room Conversation, Japan, 22 April 1972

##+ The aratis through the day
The timings vary depending on local circumstances, and may even vary with the seasons in a single temple. Some aratis are full and some are shorter. Not every temple has every one.
| Time | Out front | Meaning of the arati | Behind the curtains and in the kitchen
| 4:00 to 4:30 am | Curtains closed | | The Deities are woken and offered sweets.
| 4:30 to 5:00 am | Mangala-arati, Nrsimha prayers, Tulasi puja. Curtains open. | Mangala means auspicious. The first arati of the day, to awaken the Lord. | The kitchen starts breakfast after the Mangala-arati.
| 5:00 to 7:00 am | Curtains closed | | Bathing, dressing and ornaments. Breakfast is cooked.
| 7:00 to 7:30 am | Sringara arati and darsana, then Guru-puja. Curtains open. | Sringara means adornment. Seeing the Lord freshly dressed and ornamented. | The Deities appear freshly dressed.
| 7:30 to 8:00 am | Srimad-Bhagavatam class. Curtains open. | | Breakfast is finished in the kitchen, ready for the offering.
| 8:00 to 8:30 am | Curtains closed | | Breakfast offering
| 8:30 am to 12:00 pm | Dhupa-arati at 8:30, then open for darsana | Dhupa means incense. A short arati that offers incense. | Cooking for the Raja-bhoga
| 12:00 to 12:30 pm | Curtains closed | | Raja-bhoga offering
| 12:30 to 1:00 pm | Raja-bhoga arati. Curtains open. | Raja-bhoga means the royal meal. The arati after the main midday feast. |
| 1:00 to 4:00 pm | Temple closed | | The Deities rest. Laundry, cleaning and preparation for the evening.
| 4:00 to 4:30 pm | Curtains closed | | The Deities are woken, then a light offering of food and water (vaikali-bhoga).
| 4:30 to 6:30 pm | Dhupa or Vaikalika arati at 4:30, then open for darsana | Vaikalika means the end of the day, named for the light offering made when the Lord wakes. | Evening cooking
| 6:30 to 7:00 pm | Curtains closed | | Evening bhoga
| 7:00 to 7:30 pm | Sandhya or Gaura-arati. Curtains open. | Sandhya means twilight. The main evening arati, often sung as the Gaura-arati. |
| 7:30 to 8:00 pm | Classes. Curtains open. | | Preparation for the night
| 8:00 to 8:15 pm | Curtains closed | | Night offering, such as milk or a sweet
| 8:15 to 8:30 pm | Sayana-arati. Curtains open. | Sayana means rest. Putting the Lord to bed. |
| 8:30 pm | Curtains closed | | The Deities are put to bed. Clean-up and preparation for the next day.

##+ The conchshell: why it is blown
> Just like we keep conchshell in the Deities' room. Conchshell is considered very pure, transcendental;
>— Srila Prabhupada, Lecture on BG 2.8-12, Los Angeles, 27 November 1968
The transcendental sound of the conch purifies all who hear it, and announces the start of arati.

##+ At the same time: the offerings and the singing
@both
@left In front of the Deities
The items are offered to the Deities one after another, as Srila Prabhupada's arati instructions list them: incense, the ghee lamp, the camphor lamp, the small conch with water, a flower, a cloth and the fans.
@right In the temple room
Everyone sings the arati song and chants. When the lamp is brought round to you, pass your hand through the flame and touch it to your head.
@endboth

##+ The order of the arati, as Srila Prabhupada gave it
> Arati is performed at 1 1/2 hour before sunrise to awaken the Deities. Each offering is made by moving it in 7 big circles, starting at the Lotus Feet of the Lord, and going clockwise round. First of all, burning camphor or ghee (5 fires if possible) is offered in this way, slowly circling them before the Lord. With left hand bell is being rung, and with right hand the offerings are made by circling. Next burning dhupa is offered. Then water is offered in a conchshell. Then a nice handkerchief is offered. Then a nice flower, as a rose. Then the Deities are offered a fan, nice peacock feather fan. And the last item is the blowing of the conch shell three times. Throughout arati there is bell ringing, cymbals, mrdanga, gong, harmonium, etc.
>— Srila Prabhupada, letter to Aniruddha, Los Angeles, 14 November 1968

##+ When the lamp is brought round to you
When the lamp is offered to them, devotees pass their hand through the flame and touch it to their head.

##+ Songs sung at particular aratis
Raja-bhoga arati:
@song Yasomati Nandana
After the song:
@song Srila Prabhupada Pranati
@song Pancatattva Maha-mantra
@song Hare Krsna Maha-mantra
Sayana arati:
@song Radhe Jaya Jaya Madhava Dayite
After the song:
@song Srila Prabhupada Pranati
@song Pancatattva Maha-mantra
@song Hare Krsna Maha-mantra
The songs of the other aratis are in their own blocks (Mangala-arati, Tulasi arati, Gaura-arati).
$v48$, steps=$v48$The purpose of arati
How many full aratis
The aratis through the day
The conchshell, offerings and order
Songs sung at particular aratis$v48$, time_text=$v48$General$v48$, published=true where title=$v48$The seven aratis of the day$v48$;
update public.temple_program set title=$v48$Prema-dhvani: the calls of glorification$v48$, details=$v48$# Prema-dhvani: the calls of glorification

##+ What it is and when it is called
The Prema-Dhvani ("Sounds of love") are glorifications typically called out (in Hindi, by the way) at the end of a kirtana.

It is different from other words and calls, because it is structured and is called at set times: after the kirtan that closes a program, and again at points in the daily program (mangala-arati, the Bhagavatam class, and so on). The leader calls each line and everyone answers.

##+ The meaning of "Jaya"
"Jaya" means "glory" or "all glories". "Ki jaya" at the end of a line means "all glories to" the person or place named just before it. Everyone answers "Jaya!"

##+ The same call can be used for anyone you wish to glorify
The pattern is always the same: the name, then "ki jaya". It is used for Srila Prabhupada, for the Deities (Sri Sri Radha-Krsna, Gaura-Nitai, Jagannatha and so on), for the holy dhamas and for the devotees. The calls of Srila Prabhupada and of the Deities are the ones most often added.

##+ The calls and their meaning
Each line means "All glories to ..." the one named. The order below is the one given at the source; centres vary.
| Call | Meaning |
| jaya oṁ viṣṇu-pāda paramahaṁsa parivrājakācārya aṣṭottara-śata śrī śrīmad bhaktisiddhānta sarasvatī gosvāmī prabhupāda kī jaya | All glories to Srila Bhaktisiddhanta Sarasvati Gosvami Prabhupada |
| ananta-koṭi vaiṣṇava-vṛnda kī jaya | All glories to the unlimited millions of Vaisnavas |
| nāmācārya śrīla haridāsa ṭhākura kī jaya | All glories to Namacarya Srila Haridasa Thakura |
| prem-se kaho śrī-kṛṣṇa-caitanya-prabhu-nityānanda śrī-advaita gadādhara śrīvāsādi-gaura-bhakta-vṛnda kī jaya | All glories to Sri Krsna Caitanya, Prabhu Nityananda, Sri Advaita, Gadadhara, Srivasa and all the devotees of Lord Gauranga |
| śrī śrī rādhā-kṛṣṇa go-gopīnātha śyāma-kuṇḍa rādhā-kuṇḍa giri-govardhana kī jaya | All glories to Sri Sri Radha-Krsna, Go-Gopinatha, Syama-kunda, Radha-kunda and Giri-Govardhana |
| vṛndāvana-dhāma kī jaya | All glories to Vrndavana-dhama |
| navadvīpa-dhāma kī jaya | All glories to Navadvipa-dhama |
| yamunā-mayī kī jaya | All glories to Mother Yamuna |
| gaṅgā-mayī kī jaya | All glories to Mother Ganga |
| bhakti-devī kī jaya | All glories to Bhakti-devi |
| tulasī-devī kī jaya | All glories to Tulasi-devi |
| samaveta-bhakta-vṛnda kī jaya | All glories to the assembled devotees |
Prabhupada sometimes varied the list.

##+ The words in the calls, explained
Paramahamsa:
> Haṁsas, or swans, accept only milk out of a mixture of milk and water.
>— Srila Prabhupada, Srimad-Bhagavatam 1.18.22, purport
> The paramahaṁsa means they take the essence.
>— Srila Prabhupada, Lecture on SB 6.1.19, Los Angeles, 15 January 1970
Parivrajakacarya:
> It is the duty of a mendicant (parivrājakācārya) to experience all varieties of God's creation
>— Srila Prabhupada, Srimad-Bhagavatam 1.6.13, purport (as given at the source, in fragments)
Visnupada, Prabhupada:
> The pure devotees whose only business is serving are honored by the names Prabhupāda and Viṣṇupāda
>— Srila Prabhupada, Srimad-Bhagavatam 1.1.15, purport (as given at the source, in fragments)
Namacarya:
> Śrī Caitanya Mahāprabhu accepted him as nāmācārya, the authority in chanting the holy name.
>— Srila Prabhupada, Srimad-Bhagavatam 5.9.4, purport (as given at the source, in fragments)

##+ More word meanings
These are plain meanings of the words in the calls.
- aṣṭottara-śata: 108 (an honorific number placed before a great teacher's name)
- ananta-koṭi: ananta means unlimited, koṭi means ten million: unlimited millions
- vaiṣṇava-vṛnda: the company, or assembly, of Vaisnavas
- prem-se kaho: "say it with love"
- go-gopīnātha: Gopinatha, the Lord of the gopis
- kuṇḍa: a sacred pond. Syama-kunda and Radha-kunda are the ponds of Syama (Krsna) and of Radha
- giri-govardhana: Govardhana Hill
- dhāma: abode. Vrndavana-dhama and Navadvipa-dhama are the holy abodes of Krsna and of Lord Caitanya
- yamunā-mayī, gaṅgā-mayī: Mother Yamuna and Mother Ganga
- bhakti-devī: the goddess of devotion
- tulasī-devī: the goddess Tulasi
- samaveta: assembled

##+ Where it is called in the day
- After the kirtan that ends Mangala-arati
- After the kirtan before the Bhagavatam class
- At the end of other programs and kirtans, as the leader decides
$v48$, published=true where title=$v48$Prema-dhvani: the calls of glorification$v48$;
update public.temple_program set title=$v48$Waking up and getting ready$v48$, details=$v48$# Applying Urdhva-pundra-tilaka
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
>— Srila Prabhupada, Lecture on SB 5.5.1, Vrndavana, 23 October 1976$v48$, published=true where title=$v48$Waking up and getting ready$v48$;
update public.temple_program set title=$v48$Mangala-arati$v48$, details=$v48$# Mangala-arati: the morning arati

##+ What mangala-arati is and why we attend
> Maṅgala-ārātrika means auspicious beginning of your day.
>— Srila Prabhupada, The Nectar of Devotion lecture, Vrndavana, 13 November 1972
> Maṅgala-ārati means to get up early in the morning, take your bath, and be prepared for the maṅgala-ārati.
>— Srila Prabhupada, Garden Conversation, Aligarh, 9 October 1976

##+ The mangala-arati song (Gurvastaka)
@song Samsara Davanala Lidha
After the song:
@song Srila Prabhupada Pranati
@song Pancatattva Maha-mantra
@song Hare Krsna Maha-mantra

## Prema-dhvani
After the kirtan the leader calls the prema-dhvani. See "Prema-dhvani: the calls of glorification".

## Narasimha prayers
On August 1, 1970, Śrīla Prabhupāda taught the devotees in Los Angeles how to chant the Nṛsiṁha prayers.
@song Namaste Narasimhaya

##+ Curtains close
After the Narasimha prayer the curtains of the altar are closed. Tulasi arati follows (next block).
$v48$, steps=$v48$The conch is blown and the curtains open
The arati is offered while the song is sung
Gurvastaka
Srila Prabhupada pranati
Panca-tattva mantra
Hare Krsna maha-mantra
Prema-dhvani
Narasimha prayer
The curtains close$v48$, published=true where title=$v48$Mangala-arati$v48$;
update public.temple_program set title=$v48$Tulasi arati$v48$, details=$v48$# Tulasi arati

Tulasi arati generally follows Mangala-arati and the Narasimha prayer, after the curtains have closed.

##+ Why we worship Tulasi-devi
> Tulasi is auspicious in all respects. Simply by seeing, simply by touching, simply by remembering, simply by praying to, simply by bowing before, simply by hearing about, or simply by sowing this tree, there is always auspiciousness. Anyone who comes in touch with the Tulasi tree in the above mentioned ways lives eternally in the spiritual world.
>— Srila Prabhupada, The Nectar of Devotion
> because this Tulasī has very intimate connection with Kṛṣṇa and Viṣṇu, therefore we are worshiping.
>— Srila Prabhupada, Room Conversation, New York, 4 July 1972
> Sri Tulasī is the eternal consort of Krishna, and the most pure devotee
>— Srila Prabhupada, letter to Balai, San Francisco, 22 March 1968
> tulasī-parikramā kara, tulasī-sevana / nirantara kṛṣṇa-nāma kariha kīrtana
>— Caitanya-caritamrta, Madhya-lila 24.261
> All the devotees should pour water at least once in the morning before taking prasadam.
>— Srila Prabhupada, letter to Govinda, Los Angeles, 7 April 1970

##+ Tulasi pranama (said while bowing down)
@song Śrī Tulasī-praṇāma

##+ The Tulasi arati song
@song Namo Namah Tulasi Krsna Preyasi
After the song:
@song Srila Prabhupada Pranati
@song Pancatattva Maha-mantra
@song Hare Krsna Maha-mantra

##+ Tulasi pradaksina mantra (said while circumambulating)
@song Śrī Tulasī-pradakṣiṇa-mantra
$v48$, steps=$v48$Tulasi arati, after Mangala-arati and the Narasimha prayer
Tulasi pranama, while bowing down
The Tulasi arati song
Tulasi pradaksina mantra, while circumambulating Tulasi-devi$v48$, time_text=$v48$5:00 - 5:30 AM$v48$, published=true where title=$v48$Tulasi arati and Siksastakam$v48$;
insert into public.temple_program (sort_order,time_text,title,steps,song_titles,details,image_url,published) select 35,'5:00 - 5:30 AM',$v48$Siksastakam$v48$,$v48$Siksastakam
Reading from Sri Namamrta
The Ten Offenses against the Holy Name
Vaisnava pranamas, with translation
The Mangala-arati program closes$v48$,'',$v48$# Siksastakam

##+ The Siksastakam
After Tulasi arati:
@song Ceto Darpana Marjanam

##+ Srila Prabhupada on Ceto-darpana-marjanam
> Lord Chaitanya Mahaprabhu recommended: ceto-darpana-marjanam. Marjanam means "cleanse," and darpanam means "mirror." The heart is a mirror. It is like a camera. Just as a camera takes all kinds of pictures of days and nights, so also our heart takes pictures and keeps them in an unconscious state [Subconsciousness]. Psychologists know this. The heart takes so many pictures, and therefore it becomes covered. We do not know when it has begun, but it is a fact that because there is material contact, our real identity is covered. Therefore ceto-darpana-marjanam: one has to cleanse his heart.
>— Srila Prabhupada, Science of Self-Realization
> And when the heart is cleansed, then a person becomes eligible for being freed from the clutches of maya, or the materialistic way of life. He understands that he is not this body-that he's a spirit soul, and that his business is therefore different from merely material concerns. He thinks, "Now I am engaged only in seeking these bodily comforts of life. These are not at all essential, because my body will change. Today, since I am in an American body, I think I have so many duties as an American man. Tomorrow I may be in an American dog body, and immediately my duty would change. So I can understand that these bodily concerns are not my real business. My real business is how to elevate myself-as a spirit soul-to the spiritual world, back to home, back to Godhead."
>— Srila Prabhupada
> When the mind is completely washed of all material contamination, the pure consciousness acts. The sound vibration from the spiritual sky can automatically cleanse all material contaminations, as confirmed by Chaitanya Mahaprabhu: ceto-darpanam-marjanam [Cc. Antya 20.12]. We need only take the advice of Lord Chaitanya Mahaprabhu and chant the Hare Krishna mantra to cleanse the mind of all material contamination, and this may be considered the summary of this difficult verse. As soon as the whole material contamination is washed away by this process of chanting, all desires and reactions to material activities become immediately vanquished, and real life, peaceful existence, begins. In this age of Kali it is very difficult to adopt the yogic process mentioned in this verse.
>— Srila Prabhupada
> Unless one is very expert in such yoga, the best course is to adopt the ways and means of Lord Chaitanya Mahaprabhu, Sri-Krishna-sankirtanam. Thus one can gloriously become freed from all material contamination by the simple process of chanting Hare Krishna, Hare Krishna, Krishna Krishna, Hare Hare / Hare Rama, Hare Rama, Rama Rama, Hare Hare. Just as life in this material world has its beginning in material sound, similarly a spiritual life has its beginning in this spiritual sound vibration.
>— Srila Prabhupada, Srimad-Bhagavatam 4.23.17, purport
> In His Siksastaka, Lord Chaitanya describes the progressive benefits of chanting Hare Krishna. First, ceto-darpana-marjanam [Cc. Antya 20.12]. The beginning is cleansing the heart, because we are impure on account of dirty things within our heart, accumulated lifetime after lifetime in the animalistic way of life. So everything-advancement of spiritual life, culture, tapasya-is meant to cleanse the heart. And in this process of chanting the maha-mantra, the first installment of benefit is the cleansing of the heart. Ceto-darpana-marjanam.
>— Srila Prabhupada
> Specifically, chanting the Hare Krishna mantra purifies one, and this chanting is therefore recommended by Sri Chaitanya Mahaprabhu. Ceto-darpana-marjanam: [Cc. Antya 20.12] by chanting the names of Krishna, the mirror of the heart is cleansed, and the devotee loses interest in everything external. When one is influenced by the external energy of the Lord, his heart is impure. When one's heart is not pure, he cannot see how things are related to the Supreme Personality of Godhead. Idam hi visvam bhagavan ivetarah (Bhag. 1.5.20). He whose heart is purified can see that the whole cosmic manifestation is but the Supreme Personality of Godhead, but he whose heart is contaminated sees things differently. Therefore by sat-sanga, or association with devotees, one becomes perfectly pure in heart.
>— Srila Prabhupada, Srimad-Bhagavatam 4.24.59, purport
> In this way the person who chants Hare Krishna purifies his consciousness. Then his materialistic activity is stopped. He knows, "This is simply a waste of time. I must act spiritually." That is knowledge, which comes from cleansing the heart (ceto-darpana-marjanam [Cc. Antya 20.12]). The illusion of wrongly working on the basis of the bodily concept of life is overcome simply by the chanting of the Hare Krishna maha-mantra. This is the first installment of benefit from chanting.
>— Srila Prabhupada, Civilization and Transcendence

##+ Reading from Sri Namamrta
After the Siksastakam, a reading from Sri Namamrta is given.

##+ The Ten Offenses against the Holy Name
@song The Ten Offenses to the Holy Name

##+ Vaisnava pranamas, with translation
Vaisnava pranamas are offered, with their translation. This closes the Mangala-arati program.
@song Srī Vaiṣṇava Praṇāma
$v48$,null,true where not exists (select 1 from public.temple_program where title=$v48$Siksastakam$v48$);
update public.temple_program set title=$v48$Sringara darshan and Guru-puja$v48$, details=$v48$# Sringara darshan and Guru-puja

##+ The curtains open
The curtains open for darshan while "Govinda adi purusa" (Brahma-samhita, sung by Yamuna-devi) is played.
@song Isvara Parama Krsna

##+ Circumambulating the altar and taking caranamrta
Devotees circumambulate the altar and take caranamrta. Not all temples can do this because of their design, but most do. It is led by Srila Prabhupada and accompanied by kirtan.
> Caraṇāmṛta is obtained in the morning while the Lord is being washed before dressing.
>— Srila Prabhupada, The Nectar of Devotion, ch. 9 (as given at the source, in fragments)
The kirtan depends on the leader. It is usually in glorification of the Deities, for example "Jaya Radha, Banke-bihari Radha", "Jaya Gaura-Nitai", "Jaya Jagannatha", "Jaya Prabhupada", or else Srila Prabhupada pranati, Panca-tattva and the maha-mantra.

##+ Why the spiritual master is worshipped
> Guru is accepted as good as God, sākṣād-dharitvena samasta-śāstraiḥ, in all Vedic literature.
>— Srila Prabhupada, Lecture at World Health Organization, Geneva, 6 June 1974
> The guru should be treated as good as God. This is stated in all the śāstras.
>— Srila Prabhupada, letter to Karandhara, Mayapur, 29 January 1976

##+ Guru-puja and Sri Guru Vandana
Guru-puja is performed along with Sri Guru Vandana.

##+ The Guru-puja song
@song Sri Guru Carana Padma$v48$, published=true where title=$v48$Sringara darshan and Guru-puja$v48$;
update public.temple_program set title=$v48$Srimad-Bhagavatam class$v48$, details=$v48$# Srimad-Bhagavatam class

##+ The order of the class
The order may change depending on the speaker.
- Jaya Radha Madhava (with the maha-mantra, and maybe Srila Prabhupada pranama and the Panca-tattva mantra)
- Prema-dhvani
- Om namo bhagavate vasudevaya
- Srimad-Bhagavatam 1.2.4 and 1.2.18
- The verse is read
- Mangalacarana

##+ Jaya Radha Madhava
@song Jaya Radha Madhava

##+ Om namo bhagavate vasudevaya
@song Krsna Tattva

##+ Srimad-Bhagavatam 1.2.4
नारायणं नमस्कृत्य नरं चैव नरोत्तमम् ।
देवीं सरस्वतीं व्यासं ततो जयमुदीरयेत् ॥ ४ ॥

nārāyaṇaṁ namaskṛtya
naraṁ caiva narottamam
devīṁ sarasvatīṁ vyāsaṁ
tato jayam udīrayet

Synonyms: nārāyaṇam — the Personality of Godhead; namaḥ-kṛtya — after offering respectful obeisances; naram ca eva — and Nārāyaṇa Ṛṣi; nara-uttamam — the supermost human being; devīm — the goddess; sarasvatīm — the mistress of learning; vyāsam — Vyāsadeva; tataḥ — thereafter; jayam — all that is meant for conquering; udīrayet — be announced.

> Before reciting this Śrīmad-Bhāgavatam, which is the very means of conquest, one should offer respectful obeisances unto the Personality of Godhead, Nārāyaṇa, unto Nara-nārāyaṇa Ṛṣi, the supermost human being, unto Mother Sarasvatī, the goddess of learning, and unto Śrīla Vyāsadeva, the author.
>— Srila Prabhupada, Srimad-Bhagavatam 1.2.4, translation

Purport:
> All the Vedic literatures and the Purāṇas are meant for conquering the darkest region of material existence. The living being is in the state of forgetfulness of his relation with God due to his being overly attracted to material sense gratification from time immemorial. His struggle for existence in the material world is perpetual, and it is not possible for him to get out of it by making plans. If he at all wants to conquer this perpetual struggle for existence, he must reestablish his eternal relation with God. And one who wants to adopt such remedial measures must take shelter of literatures such as the Vedas and the Purāṇas. Foolish people say that the Purāṇas have no connection with the Vedas. However, the Purāṇas are supplementary explanations of the Vedas intended for different types of men. All men are not equal. There are men who are conducted by the mode of goodness, others who are under the mode of passion and others who are under the mode of ignorance. The Purāṇas are so divided that any class of men can take advantage of them and gradually regain their lost position and get out of the hard struggle for existence. Śrīla Sūta Gosvāmī shows the way of chanting the Purāṇas. This may be followed by persons who aspire to be preachers of the Vedic literatures and the Purāṇas. Śrīmad-Bhāgavatam is the spotless Purāṇa, and it is especially meant for those who desire to get out of the material entanglement permanently.
>— Srila Prabhupada, Srimad-Bhagavatam 1.2.4, purport

##+ Srimad-Bhagavatam 1.2.18
नष्टप्रायेष्वभद्रेषु नित्यं भागवतसेवया ।
भगवत्युत्तमश्लोके भक्तिर्भवति नैष्ठिकी ॥ १८ ॥

naṣṭa-prāyeṣv abhadreṣu
nityaṁ bhāgavata-sevayā
bhagavaty uttama-śloke
bhaktir bhavati naiṣṭhikī

Synonyms: naṣṭa — destroyed; prāyeṣu — almost to nil; abhadreṣu — all that is inauspicious; nityam — regularly; bhāgavata — Śrīmad-Bhāgavatam or the pure devotee; sevayā — by serving; bhagavati — unto the Personality of Godhead; uttama — transcendental; śloke — prayers; bhaktiḥ — loving service; bhavati — comes into being; naiṣṭhikī — irrevocable.

> By regular attendance in classes on the Bhāgavatam and by rendering of service to the pure devotee, all that is troublesome to the heart is almost completely destroyed, and loving service unto the Personality of Godhead, who is praised with transcendental songs, is established as an irrevocable fact.
>— Srila Prabhupada, Srimad-Bhagavatam 1.2.18, translation

Purport:
> Here is the remedy for eliminating all inauspicious things within the heart, which are considered to be obstacles in the path of self-realization. The remedy is the association of the Bhāgavatas. There are two types of Bhāgavatas, namely the book Bhāgavata and the devotee Bhāgavata. Both the Bhāgavatas are competent remedies, and both of them or either of them can be good enough to eliminate the obstacles. A devotee Bhāgavata is as good as the book Bhāgavata because the devotee Bhāgavata leads his life in terms of the book Bhāgavata and the book Bhāgavata is full of information about the Personality of Godhead and His pure devotees, who are also Bhāgavatas. Bhāgavata book and person are identical.
> The devotee Bhāgavata is a direct representative of Bhagavān, the Personality of Godhead. So by pleasing the devotee Bhāgavata one can receive the benefit of the book Bhāgavata. Human reason fails to understand how by serving the devotee Bhāgavata or the book Bhāgavata one gets gradual promotion on the path of devotion. But actually these are facts explained by Śrīla Nāradadeva, who happened to be a maidservant’s son in his previous life. The maidservant was engaged in the menial service of the sages, and thus he also came into contact with them. And simply by associating with them and accepting the remnants of foodstuff left by the sages, the son of the maidservant got the chance to become the great devotee and personality Śrīla Nāradadeva. These are the miraculous effects of the association of Bhāgavatas. And to understand these effects practically, it should be noted that by such sincere association of the Bhāgavatas one is sure to receive transcendental knowledge very easily, with the result that he becomes fixed in the devotional service of the Lord. The more progress is made in devotional service under the guidance of the Bhāgavatas, the more one becomes fixed in the transcendental loving service of the Lord. The messages of the book Bhāgavata, therefore, have to be received from the devotee Bhāgavata, and the combination of these two Bhāgavatas will help the neophyte devotee to make progress on and on.
>— Srila Prabhupada, Srimad-Bhagavatam 1.2.18, purport

##+ Mangalacarana
@song Mańgalācaraṇa

##+ Why we hear the Bhagavatam daily
> By regular attendance in classes on the Bhāgavatam and by rendering of service to the pure devotee, all that is troublesome to the heart is almost completely destroyed, and loving service unto the Personality of Godhead, who is praised with transcendental songs, is established as an irrevocable fact.
>— Srimad-Bhagavatam 1.2.18, translation (as given at the source, in fragments)
> These classes of Bhagavad-gītā and Śrīmad-Bhāgavatam as you are now holding must be continued very rigidly.
>— Srila Prabhupada, letter to Yamuna, Gurudasa, Los Angeles, 16 April 1970$v48$, published=true where title=$v48$Srimad-Bhagavatam class$v48$;
update public.temple_program set title=$v48$Breakfast prasadam$v48$, details=$v48$# Honoring prasadam

##+ Why we sing before honoring prasadam
> It is the practice of Vaiṣṇavas while taking prasādam to chant the holy name of Lord Hari at intervals
>— Srila Prabhupada, Caitanya-caritamrta Madhya-lila 11.209, purport (as given at the source, in fragments)
> Prasādam, that is also Kṛṣṇa.
>— Srila Prabhupada, Lecture on BG 4.24, Bombay, 13 April 1974
> We are meant for eating the remnants of foodstuff offered to Kṛṣṇa.
>— Srila Prabhupada, Lecture on BG 1.21-22, London, 18 July 1973

##+ The prasadam songs
@song Sarira Avidya Jala
@song Maha Prasade Govinde$v48$, published=true where title=$v48$Breakfast prasadam$v48$;
update public.temple_program set title=$v48$Evening Tulasi puja$v48$, details=$v48$# Evening Tulasi puja

##+ Tulasi pranama (said while bowing down)
@song Śrī Tulasī-praṇāma

##+ The Tulasi song
@song Namo Namah Tulasi Krsna Preyasi
After the song:
@song Srila Prabhupada Pranati
@song Pancatattva Maha-mantra
@song Hare Krsna Maha-mantra

##+ Tulasi pradaksina mantra (said while circumambulating)
@song Śrī Tulasī-pradakṣiṇa-mantra
$v48$, steps=$v48$Bow down (pranam) to Tulasi-devi
Sing the Tulasi song
Circumambulate Tulasi-devi$v48$, published=true where title=$v48$Evening Tulasi puja$v48$;
update public.temple_program set title=$v48$Gaura-arati$v48$, details=$v48$# Gaura-arati

##+ The Gaura-arati song
@song Jaya Jaya Goracander Arotik
After the song:
@song Srila Prabhupada Pranati
@song Pancatattva Maha-mantra
@song Hare Krsna Maha-mantra

## Prema-dhvani
The calls of glorification after the kirtana. See "Prema-dhvani: the calls of glorification".
$v48$, steps=$v48$The Gaura-arati song is sung with kirtana
Srila Prabhupada pranati, Panca-tattva and maha-mantra
Prema-dhvani$v48$, published=true where title=$v48$Gaura-arati$v48$;
update public.temple_program set title=$v48$Evening class and reading$v48$, details=$v48$# Evening class and reading

##+ What happens
there is sometimes reading from the Kṛṣṇa Book, and/or singing of bhajans.

The evening class is on Bhagavad-gītā.
$v48$, published=true where title=$v48$Evening class and reading$v48$;
update public.temple_program set title=$v48$Closing of the temple$v48$, details=$v48$# Closing of the temple

##+ Sayana seva
Finally is Sayana seva, about 9:00, when darsana closes for the day.
$v48$, published=true where title=$v48$Closing of the temple$v48$;
update public.temple_program set time_text='General' where time_text in ('Any time','Through the day','Before you come in');
commit;
