-- SQL 49: Raja-bhoga and Sayana arati at their own times; Waking-up steps back in the block; Prema-dhvani in your form (one block, 3 subtopics, and the full text wherever it is called); Tulasi arati order; Prabhupada quotes on the Lord appearing as stone/wood; Siksastakam text as is.
-- Run after SQL 48. REPLACES the text of the blocks named in it (copy your own edits first). Safe to re-run.
begin;
insert into public.songbook (title,section,author_group,note,stanzas,temple_order,sort_order,source,published) select $v49$Prema-dhvani$v49$,'pranama','Pranama mantras',$v49$Some chant this form for an ācārya who has left this world: Jaya nitya-līlā-praviṣṭa oṁ viṣṇupāda paramahaṁsa parivrājakācārya aṣṭottara-śata Śrī Śrīmad [name] kī jaya! (nitya: eternal; līlā: pastimes; praviṣṭa: entered. All glories to [name], who has entered the eternal pastimes of the Lord.) For living Vaiṣṇavas the regular form is used.$v49$,$v49$[{"n": "1", "text": "jaya oṁ viṣṇupāda paramahaṁsa parivrājakācārya aṣṭottara-śata Śrī Śrīmad A. C. Bhaktivedānta Swāmī Prabhupāda kī jaya!", "tr": {"en": "All glories to the 108-fold honored A. C. Bhaktivedānta Swāmī Prabhupāda, the swanlike wandering teacher at Viṣṇu's feet."}}, {"n": "2", "text": "jaya oṁ viṣṇupāda paramahaṁsa parivrājakācārya aṣṭottara-śata Śrī Śrīmad Bhaktisiddhānta Sarasvatī Gosvāmī Mahārāja Prabhupāda kī jaya!", "tr": {"en": "All glories to Bhaktisiddhānta Sarasvatī Gosvāmī Mahārāja Prabhupāda, the spiritual master of Śrīla Prabhupāda."}}, {"n": "3", "text": "jaya oṁ viṣṇupāda paramahaṁsa parivrājakācārya aṣṭottara-śata Śrī Śrīmad Gaurakiśora dāsa Bābājī Mahārāja kī jaya!", "tr": {"en": "All glories to Gaurakiśora dāsa Bābājī Mahārāja, the servant of the youthful Gaura."}}, {"n": "4", "text": "jaya oṁ viṣṇupāda paramahaṁsa parivrājakācārya aṣṭottara-śata Śrī Śrīmad Saccidānanda Bhaktivinoda Ṭhākura kī jaya!", "tr": {"en": "All glories to Saccidānanda Bhaktivinoda Ṭhākura, who delights in devotion. (Some temples omit Saccidānanda here.)"}}, {"n": "5", "text": "jaya oṁ viṣṇupāda paramahaṁsa parivrājakācārya aṣṭottara-śata Śrī Śrīmad Jagannātha dāsa Bābājī Mahārāja kī jaya!", "tr": {"en": "All glories to Jagannātha dāsa Bābājī Mahārāja, the servant of Lord Jagannātha."}}, {"n": "6", "text": "Ananta-koṭi vaiṣṇava-vṛnda kī jaya!", "tr": {"en": "All glories to the unlimited millions of Vaiṣṇavas."}}, {"n": "7", "text": "Nāmācārya Śrīla Haridāsa Ṭhākura kī jaya!", "tr": {"en": "All glories to Haridāsa Ṭhākura, the teacher of the holy name."}}, {"n": "8", "text": "Śrī-kṛṣṇa-caitanya prabhu-nityānanda, śrī-advaita gadādhara śrīvāsādi-gaura-bhakta-vṛnda kī jaya!", "tr": {"en": "All glories to Lord Caitanya, Nityānanda, Advaita, Gadādhara, Śrīvāsa and all the devotees of Lord Gaura."}}, {"n": "9", "text": "Śrī-Śrī Rādhā-Kṛṣṇa, Gopa-Gopīnātha, Śyāma-kuṇḍa, Rādhā-kuṇḍa, Giri-Govardhana kī jaya!", "tr": {"en": "All glories to Rādhā and Kṛṣṇa, Gopīnātha, the two sacred ponds and Govardhana Hill."}}, {"n": "10", "text": "Śrī Vṛndāvana-dhāma kī jaya!", "tr": {"en": "All glories to the holy abode of Vṛndāvana."}}, {"n": "11", "text": "Śrī Māyāpura-dhāma kī jaya!", "tr": {"en": "All glories to the holy abode of Māyāpura, the birthplace of Lord Caitanya. (Some temples say Navadvīpa here.)"}}, {"n": "12", "text": "Śrī Jagannātha Purī-dhāma kī jaya!", "tr": {"en": "All glories to the holy abode of Jagannātha Purī, the city of Lord Jagannātha."}}, {"n": "13", "text": "Gaṅgā-mayī kī jaya! Yamunā-mayī kī jaya!", "tr": {"en": "All glories to Mother Gaṅgā and to Mother Yamunā."}}, {"n": "14", "text": "Tulasī-devī kī jaya! Bhakti-devī kī jaya!", "tr": {"en": "All glories to Tulasī-devī and to Bhakti-devī, devotional service personified."}}, {"n": "15", "text": "Śrī Hari-nāma-saṅkīrtana kī jaya!", "tr": {"en": "All glories to the congregational chanting of the holy name."}}, {"n": "16", "text": "Samavetā bhakta-vṛnda kī jaya! (said three times)", "tr": {"en": "All glories to the assembled devotees."}}, {"n": "17", "text": "Gaura-premānande Hari Haribol!", "tr": {"en": "Chant the names of the Lord in the ecstasy of love for Lord Caitanya."}}, {"n": "18", "text": "Hare Kṛṣṇa Hare Kṛṣṇa Kṛṣṇa Kṛṣṇa Hare Hare\nHare Rāma Hare Rāma Rāma Rāma Hare Hare", "tr": {"en": "O energy of the Lord, O Kṛṣṇa, O Rāma, please engage me in Your service. This is the sense Prabhupada usually gave."}}]$v49$::jsonb,11,11,'Given by the temple (as supplied by the owner)',true where not exists (select 1 from public.songbook where title=$v49$Prema-dhvani$v49$);
update public.songbook set stanzas=$v49$[{"n": "1", "text": "jaya oṁ viṣṇupāda paramahaṁsa parivrājakācārya aṣṭottara-śata Śrī Śrīmad A. C. Bhaktivedānta Swāmī Prabhupāda kī jaya!", "tr": {"en": "All glories to the 108-fold honored A. C. Bhaktivedānta Swāmī Prabhupāda, the swanlike wandering teacher at Viṣṇu's feet."}}, {"n": "2", "text": "jaya oṁ viṣṇupāda paramahaṁsa parivrājakācārya aṣṭottara-śata Śrī Śrīmad Bhaktisiddhānta Sarasvatī Gosvāmī Mahārāja Prabhupāda kī jaya!", "tr": {"en": "All glories to Bhaktisiddhānta Sarasvatī Gosvāmī Mahārāja Prabhupāda, the spiritual master of Śrīla Prabhupāda."}}, {"n": "3", "text": "jaya oṁ viṣṇupāda paramahaṁsa parivrājakācārya aṣṭottara-śata Śrī Śrīmad Gaurakiśora dāsa Bābājī Mahārāja kī jaya!", "tr": {"en": "All glories to Gaurakiśora dāsa Bābājī Mahārāja, the servant of the youthful Gaura."}}, {"n": "4", "text": "jaya oṁ viṣṇupāda paramahaṁsa parivrājakācārya aṣṭottara-śata Śrī Śrīmad Saccidānanda Bhaktivinoda Ṭhākura kī jaya!", "tr": {"en": "All glories to Saccidānanda Bhaktivinoda Ṭhākura, who delights in devotion. (Some temples omit Saccidānanda here.)"}}, {"n": "5", "text": "jaya oṁ viṣṇupāda paramahaṁsa parivrājakācārya aṣṭottara-śata Śrī Śrīmad Jagannātha dāsa Bābājī Mahārāja kī jaya!", "tr": {"en": "All glories to Jagannātha dāsa Bābājī Mahārāja, the servant of Lord Jagannātha."}}, {"n": "6", "text": "Ananta-koṭi vaiṣṇava-vṛnda kī jaya!", "tr": {"en": "All glories to the unlimited millions of Vaiṣṇavas."}}, {"n": "7", "text": "Nāmācārya Śrīla Haridāsa Ṭhākura kī jaya!", "tr": {"en": "All glories to Haridāsa Ṭhākura, the teacher of the holy name."}}, {"n": "8", "text": "Śrī-kṛṣṇa-caitanya prabhu-nityānanda, śrī-advaita gadādhara śrīvāsādi-gaura-bhakta-vṛnda kī jaya!", "tr": {"en": "All glories to Lord Caitanya, Nityānanda, Advaita, Gadādhara, Śrīvāsa and all the devotees of Lord Gaura."}}, {"n": "9", "text": "Śrī-Śrī Rādhā-Kṛṣṇa, Gopa-Gopīnātha, Śyāma-kuṇḍa, Rādhā-kuṇḍa, Giri-Govardhana kī jaya!", "tr": {"en": "All glories to Rādhā and Kṛṣṇa, Gopīnātha, the two sacred ponds and Govardhana Hill."}}, {"n": "10", "text": "Śrī Vṛndāvana-dhāma kī jaya!", "tr": {"en": "All glories to the holy abode of Vṛndāvana."}}, {"n": "11", "text": "Śrī Māyāpura-dhāma kī jaya!", "tr": {"en": "All glories to the holy abode of Māyāpura, the birthplace of Lord Caitanya. (Some temples say Navadvīpa here.)"}}, {"n": "12", "text": "Śrī Jagannātha Purī-dhāma kī jaya!", "tr": {"en": "All glories to the holy abode of Jagannātha Purī, the city of Lord Jagannātha."}}, {"n": "13", "text": "Gaṅgā-mayī kī jaya! Yamunā-mayī kī jaya!", "tr": {"en": "All glories to Mother Gaṅgā and to Mother Yamunā."}}, {"n": "14", "text": "Tulasī-devī kī jaya! Bhakti-devī kī jaya!", "tr": {"en": "All glories to Tulasī-devī and to Bhakti-devī, devotional service personified."}}, {"n": "15", "text": "Śrī Hari-nāma-saṅkīrtana kī jaya!", "tr": {"en": "All glories to the congregational chanting of the holy name."}}, {"n": "16", "text": "Samavetā bhakta-vṛnda kī jaya! (said three times)", "tr": {"en": "All glories to the assembled devotees."}}, {"n": "17", "text": "Gaura-premānande Hari Haribol!", "tr": {"en": "Chant the names of the Lord in the ecstasy of love for Lord Caitanya."}}, {"n": "18", "text": "Hare Kṛṣṇa Hare Kṛṣṇa Kṛṣṇa Kṛṣṇa Hare Hare\nHare Rāma Hare Rāma Rāma Rāma Hare Hare", "tr": {"en": "O energy of the Lord, O Kṛṣṇa, O Rāma, please engage me in Your service. This is the sense Prabhupada usually gave."}}]$v49$::jsonb, note=$v49$Some chant this form for an ācārya who has left this world: Jaya nitya-līlā-praviṣṭa oṁ viṣṇupāda paramahaṁsa parivrājakācārya aṣṭottara-śata Śrī Śrīmad [name] kī jaya! (nitya: eternal; līlā: pastimes; praviṣṭa: entered. All glories to [name], who has entered the eternal pastimes of the Lord.) For living Vaiṣṇavas the regular form is used.$v49$ where title=$v49$Prema-dhvani$v49$;
update public.temple_program set details=$v49$# Prema-dhvani: the calls of glorification

The prema-dhvani is different from other words and calls: it is structured, and it comes at specific times, after programs and kirtans. It is called in the Mangala-arati, before the Srimad-Bhagavatam class, in the Gaura-arati, and at the end of other programs and kirtans, as the leader decides. The leader calls each line and everyone answers "Jaya!"
"Jaya" means "all glories". "Kī jaya" at the end of a line means "all glories to" the one named. The same pattern can be used for Srila Prabhupada, the Deities and other names.

##+ The regular form
@songopen Prema-dhvani

## Word for word
| Line | Word | Meaning
| Opening phrase (lines 1 to 5) | jaya | all glories
| Opening phrase (lines 1 to 5) | oṁ | the sacred syllable, an auspicious beginning
| Opening phrase (lines 1 to 5) | viṣṇupāda | one who has taken shelter at the lotus feet of Viṣṇu
| Opening phrase (lines 1 to 5) | paramahaṁsa | the topmost swanlike devotee, who accepts the essence and rejects the rest
| Opening phrase (lines 1 to 5) | parivrājaka-ācārya | the wandering teacher who teaches by example
| Opening phrase (lines 1 to 5) | aṣṭottara-śata | 108, an honorific number
| Opening phrase (lines 1 to 5) | Śrī Śrīmad | honorific titles: śrī means beauty and opulence, and śrīmad means possessing them
| 1 | A. C. | Abhay Caraṇāravinda, his given name
| 1 | Bhaktivedānta | the conclusion of the Vedas, known through devotion
| 1 | Swāmī | master of the senses
| 1 | Prabhupāda | one at whose feet masters sit
| 1 | kī jaya | glories to
| 2 | Bhaktisiddhānta | the conclusion of devotion
| 2 | Sarasvatī | of the goddess of learning, a title of scholarship
| 2 | Gosvāmī | master of the senses
| 2 | Mahārāja | great king
| 3 | Gaura-kiśora | the youthful Gaura
| 3 | dāsa | servant
| 3 | Bābājī | a renounced Vaiṣṇava who lives as a mendicant
| 4 | Saccidānanda | eternal, full of knowledge and bliss
| 4 | Bhakti-vinoda | one who delights in devotion
| 4 | Ṭhākura | the worshiped one
| 5 | Jagannātha | Lord Jagannātha, the Lord of the universe
| 5 | Bābājī Mahārāja | the renounced Vaiṣṇava, the great king
| 6 | ananta | unlimited
| 6 | koṭi | ten million
| 6 | vaiṣṇava-vṛnda | the multitude of Vaiṣṇavas
| 7 | nāma-ācārya | teacher of the holy name
| 7 | Śrīla | honorific
| 8 | Kṛṣṇa-caitanya | the one who awakens Kṛṣṇa consciousness
| 8 | prabhu | Lord
| 8 | Nityānanda | eternally blissful
| 8 | Advaita | non-dual
| 8 | Gadādhara | bearer of the club
| 8 | Śrīvāsa-ādi | Śrīvāsa and the others
| 8 | gaura-bhakta-vṛnda | the multitude of devotees of Gaura
| 9 | Gopa-Gopīnātha | the Lord of the cowherd boys and of the gopīs
| 9 | kuṇḍa | a sacred pond
| 9 | Giri-Govardhana | Govardhana Hill
| 10 to 12 | dhāma | abode
| 10 to 12 | Purī | city
| 13 to 14 | mayī | an affectionate title for the river, roughly "mother"
| 15 to 16 | devī | goddess
| 17 | hari-nāma | the holy name of Hari
| 17 | saṅkīrtana | congregational chanting
| 18 | samavetā | assembled
| 18 | bhakta-vṛnda | the multitude of devotees
| 19 | Gaura-prema-ānande | in the bliss of love for Lord Gaura
| 19 | Hari haribol | chant "Hari!"
| 20 | Hare | O energy of the Lord
| 20 | Kṛṣṇa | the all-attractive Lord
| 20 | Rāma | the supreme enjoyer

## The form for departed acaryas
Some chant this form for an acarya who has left this world:
Jaya nitya-līlā-praviṣṭa oṁ viṣṇupāda paramahaṁsa parivrājakācārya aṣṭottara-śata Śrī Śrīmad [name] kī jaya!
nitya: eternal. līlā: pastimes. praviṣṭa: entered. The other words are as above.
Translation: All glories to [name], who has entered the eternal pastimes of the Lord.
It is used with the name of an acarya who has passed away. For living Vaiṣṇavas the regular form is used.
$v49$, steps=$v49$The regular form
Word for word
The form for departed acaryas$v49$, published=true where title=$v49$Prema-dhvani: the calls of glorification$v49$;
update public.temple_program set details=$v49$# Mangala-arati: the morning arati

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

##+ Prema-dhvani
@songopen Prema-dhvani

## Narasimha prayers
On August 1, 1970, Śrīla Prabhupāda taught the devotees in Los Angeles how to chant the Nṛsiṁha prayers.
@song Namaste Narasimhaya

##+ Curtains close
After the Narasimha prayer the curtains of the altar are closed. Tulasi arati follows (next block).
$v49$, published=true where title=$v49$Mangala-arati$v49$;
update public.temple_program set details=$v49$# Gaura-arati

##+ The Gaura-arati song
@song Jaya Jaya Goracander Arotik
After the song:
@song Srila Prabhupada Pranati
@song Pancatattva Maha-mantra
@song Hare Krsna Maha-mantra

##+ Prema-dhvani
@songopen Prema-dhvani
$v49$, published=true where title=$v49$Gaura-arati$v49$;
update public.temple_program set details=$v49$# Srimad-Bhagavatam class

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

##+ Prema-dhvani
@songopen Prema-dhvani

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
>— Srila Prabhupada, letter to Yamuna, Gurudasa, Los Angeles, 16 April 1970$v49$, published=true where title=$v49$Srimad-Bhagavatam class$v49$;
update public.temple_program set details=$v49$# The aratis of the day

##+ The purpose of arati
- We see the Lord as a Person, the Supreme Person.
- Our position is that of His servants.
- Serving Him personally builds our relationship with Him. It is also practice for the spiritual world.
- In His mercy the Lord takes the form of stone, wood and so on, so that He can accept our service.
- Serving the Deity calms our restlessness and keeps us thinking about the Lord.
- Since the Deity is the Lord Himself, He performs all activities (waking up, taking His bath, eating, sleeping, dressing, giving darshan and so on), with our help as His servants.
- We offer the best, out of love, and to keep ourselves engaged.
- The process is given in the scriptures, so that we do not speculate. It is also flexible, according to our ability.
> because we cannot see the Supreme Personality of Godhead with these blunt eyes, He has assumed the form of a stone.
>— Srila Prabhupada, Lecture on BG 13.15, Bombay, 9 October 1973 (as given at the source, in fragments)
> To bestow causeless mercy upon us, the Lord appears as the arcā-mūrti so that we can see Him.
>— Srila Prabhupada, Caitanya-caritamrta Madhya-lila 20.217, purport (as given at the source, in fragments)
> He has descended in arcā-mūrti to talk with you, to be visible by you.
>— Srila Prabhupada, Lecture on SB 3.25.35, Bombay, 4 December 1974 (as given at the source, in fragments)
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
The songs of the arati are in the blocks for each time of day: Mangala-arati, Tulasi arati, Raja-bhoga arati, Gaura-arati and Sayana arati.
$v49$, steps=$v49$The purpose of arati
How many full aratis
The aratis through the day
The conchshell, offerings and order$v49$, published=true where title=$v49$The seven aratis of the day$v49$;
insert into public.temple_program (sort_order,time_text,title,steps,song_titles,details,image_url,published) select 80,$v49$12:30 - 1:00 PM$v49$,$v49$Raja-bhoga arati$v49$,$v49$The Raja-bhoga arati is offered
The song is sung
Srila Prabhupada pranati, Panca-tattva and maha-mantra$v49$,'',$v49$# Raja-bhoga arati

##+ The Raja-bhoga arati song
@song Yasomati Nandana
After the song:
@song Srila Prabhupada Pranati
@song Pancatattva Maha-mantra
@song Hare Krsna Maha-mantra
$v49$,null,true where not exists (select 1 from public.temple_program where title=$v49$Raja-bhoga arati$v49$);
insert into public.temple_program (sort_order,time_text,title,steps,song_titles,details,image_url,published) select 135,$v49$8:15 - 8:30 PM$v49$,$v49$Sayana arati$v49$,$v49$The Sayana arati is offered
The song is sung
Srila Prabhupada pranati, Panca-tattva and maha-mantra$v49$,'',$v49$# Sayana arati

##+ The Sayana arati song
@song Radhe Jaya Jaya Madhava Dayite
After the song:
@song Srila Prabhupada Pranati
@song Pancatattva Maha-mantra
@song Hare Krsna Maha-mantra
$v49$,null,true where not exists (select 1 from public.temple_program where title=$v49$Sayana arati$v49$);
update public.temple_program set details=$v49$# Applying Urdhva-pundra-tilaka

##+ Waking up and getting ready
- Rise and relieve yourself
- Brush your teeth
- Bathe
- Apply tilak (the tilak mantras are below)
- After washing your right hand, wipe the remaining water on your sikha while chanting om vasudevaya namah
- Put on clean clothes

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
>— Srila Prabhupada, Lecture on SB 5.5.1, Vrndavana, 23 October 1976$v49$, published=true where title=$v49$Waking up and getting ready$v49$;
update public.temple_program set details=$v49$# Tulasi arati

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

##+ Tulasi pradaksina mantra (said while circumambulating)
@song Śrī Tulasī-pradakṣiṇa-mantra

##+ The maha-mantra
@song Hare Krsna Maha-mantra

##+ Closing calls
At the end, "Jaya Tulasi Maharani", "Jaya Tulasi Devi", "Jaya Vrnda Devi" or "Jaya Vrnde" is called, or a mixture of these.

##+ Pranams again before closing
Pranams are offered again before the arati is closed.
@song Śrī Tulasī-praṇāma
$v49$, steps=$v49$Tulasi arati, after Mangala-arati and the Narasimha prayer
Tulasi pranama, while bowing down
The Tulasi arati song
Tulasi pradaksina mantra, then the maha-mantra
Closing calls and pranams again$v49$, published=true where title=$v49$Tulasi arati$v49$;
update public.temple_program set details=$v49$# Evening Tulasi puja

##+ Tulasi pranama (said while bowing down)
@song Śrī Tulasī-praṇāma

##+ The Tulasi song
@song Namo Namah Tulasi Krsna Preyasi

##+ Tulasi pradaksina mantra (said while circumambulating)
@song Śrī Tulasī-pradakṣiṇa-mantra

##+ The maha-mantra
@song Hare Krsna Maha-mantra

##+ Closing calls
At the end, "Jaya Tulasi Maharani", "Jaya Tulasi Devi", "Jaya Vrnda Devi" or "Jaya Vrnde" is called, or a mixture of these.

##+ Pranams again before closing
Pranams are offered again before the arati is closed.
@song Śrī Tulasī-praṇāma
$v49$, steps=$v49$Bow down (pranam) to Tulasi-devi
Sing the Tulasi song
Circumambulate Tulasi-devi, then the maha-mantra
Closing calls and pranams again$v49$, published=true where title=$v49$Evening Tulasi puja$v49$;
update public.temple_program set details=$v49$# Siksastakam

##+ The Siksastakam
After Tulasi arati:
@song Ceto Darpana Marjanam

##+ Srila Prabhupada on Ceto-darpana-marjanam
Lord Chaitanya Mahaprabhu recommended: ceto-darpana-marjanam. Marjanam means "cleanse," and darpanam means "mirror." The heart is a mirror. It is like a camera. Just as a camera takes all kinds of pictures of days and nights, so also our heart takes pictures and keeps them in an unconscious state [Subconsciousness]. Psychologists know this. The heart takes so many pictures, and therefore it becomes covered. We do not know when it has begun, but it is a fact that because there is material contact, our real identity is covered. Therefore ceto-darpana-marjanam: one has to cleanse his heart. (SP: Science of Selfrealization)

And when the heart is cleansed, then a person becomes eligible for being freed from the clutches of maya, or the materialistic way of life. He understands that he is not this body-that he's a spirit soul, and that his business is therefore different from merely material concerns. He thinks, "Now I am engaged only in seeking these bodily comforts of life. These are not at all essential, because my body will change. Today, since I am in an American body, I think I have so many duties as an American man. Tomorrow I may be in an American dog body, and immediately my duty would change. So I can understand that these bodily concerns are not my real business. My real business is how to elevate myself-as a spirit soul-to the spiritual world, back to home, back to Godhead."

When the mind is completely washed of all material contamination, the pure consciousness acts. The sound vibration from the spiritual sky can automatically cleanse all material contaminations, as confirmed by Chaitanya Mahaprabhu: ceto-darpanam-marjanam [Cc. Antya 20.12]. We need only take the advice of Lord Chaitanya Mahaprabhu and chant the Hare Krishna mantra to cleanse the mind of all material contamination, and this may be considered the summary of this difficult verse. As soon as the whole material contamination is washed away by this process of chanting, all desires and reactions to material activities become immediately vanquished, and real life, peaceful existence, begins. In this age of Kali it is very difficult to adopt the yogic process mentioned in this verse.

Unless one is very expert in such yoga, the best course is to adopt the ways and means of Lord Chaitanya Mahaprabhu, Sri-Krishna-sankirtanam. Thus one can gloriously become freed from all material contamination by the simple process of chanting Hare Krishna, Hare Krishna, Krishna Krishna, Hare Hare / Hare Rama, Hare Rama, Rama Rama, Hare Hare. Just as life in this material world has its beginning in material sound, similarly a spiritual life has its beginning in this spiritual sound vibration. (SB 4.23.17 pp)

In His Siksastaka, Lord Chaitanya describes the progressive benefits of chanting Hare Krishna. First, ceto-darpana-marjanam [Cc. Antya 20.12]. The beginning is cleansing the heart, because we are impure on account of dirty things within our heart, accumulated lifetime after lifetime in the animalistic way of life. So everything-advancement of spiritual life, culture, tapasya-is meant to cleanse the heart. And in this process of chanting the maha-mantra, the first installment of benefit is the cleansing of the heart. Ceto-darpana-marjanam.

Specifically, chanting the Hare Krishna mantra purifies one, and this chanting is therefore recommended by Sri Chaitanya Mahaprabhu. Ceto-darpana-marjanam: [Cc. Antya 20.12] by chanting the names of Krishna, the mirror of the heart is cleansed, and the devotee loses interest in everything external. When one is influenced by the external energy of the Lord, his heart is impure. When one's heart is not pure, he cannot see how things are related to the Supreme Personality of Godhead. Idam hi visvam bhagavan ivetarah (Bhag. 1.5.20). He whose heart is purified can see that the whole cosmic manifestation is but the Supreme Personality of Godhead, but he whose heart is contaminated sees things differently. Therefore by sat-sanga, or association with devotees, one becomes perfectly pure in heart. (SB 4.24.59 pp)

In this way the person who chants Hare Krishna purifies his consciousness. Then his materialistic activity is stopped. He knows, "This is simply a waste of time. I must act spiritually." That is knowledge, which comes from cleansing the heart (ceto-darpana-marjanam [Cc. Antya 20.12]). The illusion of wrongly working on the basis of the bodily concept of life is overcome simply by the chanting of the Hare Krishna maha-mantra. This is the first installment of benefit from chanting. (SP: Civilization and Transcendence)

##+ Reading from Sri Namamrta
After the Siksastakam, a reading from Sri Namamrta is given.

##+ The Ten Offenses against the Holy Name
@song The Ten Offenses to the Holy Name

##+ Vaisnava pranamas, with translation
Vaisnava pranamas are offered, with their translation. This closes the Mangala-arati program.
@song Srī Vaiṣṇava Praṇāma
$v49$, published=true where title=$v49$Siksastakam$v49$;
commit;
