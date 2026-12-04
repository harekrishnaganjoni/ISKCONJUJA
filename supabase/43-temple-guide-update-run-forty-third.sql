-- Temple guide update 43. Run after SQL 41 and 42. Safe to re-run.
-- Adds two blocks (How to use this guide, Prema-dhvani) and REPLACES the text of: Words and calls, Mangala-arati, Tulasi arati, Sringara/Guru-puja, Bhagavatam class
-- with the sequence you dictated. If you edited those five blocks in Admin, copy your edits first: the replace happens once, then your later edits are kept.
begin;
insert into public.temple_program (sort_order,time_text,title,steps,song_titles,details,image_url,published) select 1,$v43$Any time$v43$,$v43$How to use this guide$v43$,$v43$Different temples, different times
Where to start$v43$,'',$v43$# How to use this guide

##+ Different temples, different times
Generally, Tulasi arati happens after Mangala-arati and the Narasimha prayer, once the curtains have closed.
Sometimes the Mangala-arati time may vary, or someone may be improvising their own at home. This guide is meant to be a complete guide for either case: follow the steps in order, and leave out what your place does not have.
Not every temple does every item below, or in the same way. It is still good to know them all.

##+ Where to start
- Newcomer: read "Temple etiquette (before you enter)" and "Words and calls you will hear".
- Morning: begin at "Mangala-arati".
- Evening: begin at "Evening Tulasi puja".
- Prema-dhvani, which comes after programs and kirtans, has its own block.
$v43$,null,true where not exists (select 1 from public.temple_program where title=$v43$How to use this guide$v43$);
insert into public.temple_program (sort_order,time_text,title,steps,song_titles,details,image_url,published) select 8,$v43$After programs and kirtans$v43$,$v43$Prema-dhvani: the calls of glorification$v43$,$v43$What it is
The meaning of Jaya
Use with names
The calls and their meaning$v43$,'',$v43$# Prema-dhvani: the calls of glorification

##+ What it is and when it is called
> The Prema-Dhvani ("Sounds of love") are glorifications typically called out (in Hindi, by the way) at the end of a kirtana.
>— Jayadvaita Swami, Prema-dhvani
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
> Prabhupada sometimes varied the list.
>— Jayadvaita Swami, Prema-dhvani (the page's own note; our centre's wording may differ)

##+ Where it is called in the day
- After the kirtan that ends Mangala-arati
- After the kirtan before the Bhagavatam class
- At the end of other programs and kirtans, as the leader decides
$v43$,null,true where not exists (select 1 from public.temple_program where title=$v43$Prema-dhvani: the calls of glorification$v43$);
update public.temple_program set steps=$v43$Haribol
Prema-dhvani (see its own block)$v43$, details=$v43$# Words and calls you will hear

##+ Haribol
> Hari bol means "the sound of Hari, or the Lord."
>— Srila Prabhupada, Lecture on CC Adi-lila 7.149-171, San Francisco, 18 March 1967
> That is a shortcut of Hare Kṛṣṇa.
>— Srila Prabhupada, same lecture
> So whenever there was some greeting, Caitanya Mahāprabhu used to answer, raising His hands, "Hari bol."
>— Srila Prabhupada, same lecture

## Prema-dhvani
It has its own block, "Prema-dhvani: the calls of glorification", with the full list and what each call means.
$v43$, published=true where title=$v43$Words and calls you will hear$v43$ and details not like $v43$%its own block%$v43$;
update public.temple_program set steps=$v43$The conch is blown and the curtains open
The arati is offered while the song is sung
Gurvastaka
Srila Prabhupada pranati
Panca-tattva mantra
Hare Krsna maha-mantra
Prema-dhvani
Narasimha prayer
The curtains close$v43$, details=$v43$# Mangala-arati: the morning arati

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

## At the same time: the offerings and the singing
@both
@left In front of the Deities
The items are offered to the Deities one after another, as Srila Prabhupada's arati instructions list them: incense, the ghee lamp, the camphor lamp, the small conch with water, a flower, a cloth and the fans.
@right In the temple room
Everyone sings the mangala-arati song (below) and chants. When the lamp is brought round to you, pass your hand through the flame and touch it to your head.
@endboth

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
After the kirtan the leader calls the prema-dhvani. See "Prema-dhvani: the calls of glorification".

## Narasimha prayers
> On August 1, 1970, Śrīla Prabhupāda taught the devotees in Los Angeles how to chant the Nṛsiṁha prayers.
>— Jayadvaita Swami, Nrsimha kirtana
@song Namaste Narasimhaya

##+ Curtains close
After the Narasimha prayer the curtains of the altar are closed. Tulasi arati follows (next block).
$v43$, published=true where title=$v43$Mangala-arati$v43$ and details not like $v43$%Curtains close%$v43$;
update public.temple_program set steps=$v43$Tulasi arati: after Mangala-arati and the Narasimha prayer, once the curtains are closed
Tulasi pranama, while bowing down
Sing the Tulasi song and circumambulate Tulasi-devi
Siksastakam
Reading from Sri Namamrta
The Ten Offenses against the Holy Name
Vaisnava pranamas, with translation
The Mangala-arati program closes$v43$, details=$v43$# Tulasi arati and Siksastakam

Tulasi arati generally follows Mangala-arati and the Narasimha prayer, after the curtains have closed.

##+ Why we worship Tulasi-devi
> because this Tulasī has very intimate connection with Kṛṣṇa and Viṣṇu, therefore we are worshiping.
>— Srila Prabhupada, Room Conversation, New York, 4 July 1972
> Sri Tulasī is the eternal consort of Krishna, and the most pure devotee
>— Srila Prabhupada, letter to Balai, San Francisco, 22 March 1968
> tulasī-parikramā kara, tulasī-sevana / nirantara kṛṣṇa-nāma kariha kīrtana
>— Caitanya-caritamrta, Madhya-lila 24.261
> All the devotees should pour water at least once in the morning before taking prasadam.
>— Srila Prabhupada, letter to Govinda, Los Angeles, 7 April 1970

##+ Tulasi pranama (said while bowing down)
Vrindayai tulasi devyai ...

##+ The Tulasi song
@song Namo Namah Tulasi Krsna Preyasi

##+ Siksastakam
@song Ceto Darpana Marjanam$v43$, published=true where title=$v43$Tulasi arati and Siksastakam$v43$ and details not like $v43$%Tulasi pranama%$v43$;
update public.temple_program set steps=$v43$The curtains open: Govinda adi purusa is played
Circumambulate the altar and take caranamrta, with kirtan
Guru-puja, with Sri Guru Vandana$v43$, details=$v43$# Sringara darshan and Guru-puja

##+ The curtains open
The curtains open for darshan while "Govinda adi purusa" (Brahma-samhita, sung by Yamuna-devi) is played.

##+ Circumambulating the altar and taking caranamrta
Devotees circumambulate the altar and take caranamrta. Not all temples can do this because of their design, but most do. It is led by Srila Prabhupada and accompanied by kirtan.
> Caraṇāmṛta is obtained in the morning while the Lord is being washed before dressing.
>— Srila Prabhupada, The Nectar of Devotion, ch. 9 (as given at the source, in fragments)
The kirtan depends on the leader. It is usually in glorification of the Deities, for example "Jaya Radha, Banke-bihari Radha", "Jaya Gaura-Nitai", "Jaya Jagannatha", "Jaya Prabhupada", or else Srila Prabhupada pranati, Panca-tattva and the maha-mantra.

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

##+ Guru-puja and Sri Guru Vandana
Guru-puja is performed along with Sri Guru Vandana.

##+ The Guru-puja song
@song Sri Guru Carana Padma$v43$, published=true where title=$v43$Sringara darshan and Guru-puja$v43$ and details not like $v43$%caranamrta%$v43$;
update public.temple_program set steps=$v43$Jaya Radha Madhava, with the maha-mantra (and maybe Srila Prabhupada pranama and the Panca-tattva mantra)
Prema-dhvani
Om namo bhagavate vasudevaya
Srimad-Bhagavatam 1.2.4 and 1.2.18
The verse is read
Mangalacarana (order may change with the speaker)$v43$, details=$v43$# Srimad-Bhagavatam class

##+ The order of the class
The order may change depending on the speaker.
- Jaya Radha Madhava (with the maha-mantra, and maybe Srila Prabhupada pranama and the Panca-tattva mantra)
- Prema-dhvani
- Om namo bhagavate vasudevaya
- Srimad-Bhagavatam 1.2.4 and 1.2.18
- The verse is read
- Mangalacarana
@song Jaya Radha Madhava

##+ Why we hear the Bhagavatam daily
> By regular attendance in classes on the Bhāgavatam and by rendering of service to the pure devotee, all that is troublesome to the heart is almost completely destroyed, and loving service unto the Personality of Godhead, who is praised with transcendental songs, is established as an irrevocable fact.
>— Srimad-Bhagavatam 1.2.18, translation (as given at the source, in fragments)
> These classes of Bhagavad-gītā and Śrīmad-Bhāgavatam as you are now holding must be continued very rigidly.
>— Srila Prabhupada, letter to Yamuna, Gurudasa, Los Angeles, 16 April 1970$v43$, published=true where title=$v43$Srimad-Bhagavatam class$v43$ and details not like $v43$%The order of the class%$v43$;
commit;
