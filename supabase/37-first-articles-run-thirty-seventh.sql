-- ============================================================
-- ISKCON JUJA: the four first member articles, with a display window (run once in the Supabase SQL Editor; safe to re-run)
--   show_days  how many days after the calendar day the article stays on the dashboard "This week" list (default 7); after that it is archived
-- Articles come back by themselves every year (they are matched to the calendar day by name).
-- Adds: Sri Nimbarkacarya (24 Nov 2026), Sri Krsna Rasayatra (24 Nov), Katyayani Vrata (25 Nov);
-- replaces the earlier Bhugarbha / Kasisvara text with the final version (23 Nov).
-- Needs SQL 36 first.
-- ============================================================
alter table public.articles add column if not exists show_days integer not null default 7;

insert into public.articles (title, body, author, article_date, source, published, members_only, match_text, show_days)
select 'Sri Bhugarbha Gosvami and Sri Kasisvara Pandita', $a1$All glories to Sri Guru and Gauranga.

## Sri Bhugarbha Gosvami

> CC Ādi 8.68
> paṇḍita-gosāñira śiṣya — bhūgarbha gosāñi
> gaura-kathā vinā āra mukhe anya nāi

Translation: Bhūgarbha Gosāñi, a disciple of Paṇḍita Gosāñi, was always engaged in topics regarding Lord Caitanya, knowing nothing else.

The eleventh branch of Gadādhara Gosvāmī was Bhūgarbha Gosāñi, and the twelfth was Bhāgavata dāsa. Both of them went to Vṛndāvana and resided there for life.¹

Purport: Bhūgarbha Gosāñi, formerly known as Prema-mañjarī, was a great friend of Lokanātha Gosvāmī, who constructed the temple of Gokulānanda, one of the seven important temples of Vṛndāvana — namely those of Govinda, Gopīnātha, Madana-mohana, Rādhāramaṇa, Śyāmasundara, Rādhā-Dāmodara and Gokulānanda — which are authorized institutions of Gauḍīya Vaiṣṇavas.

## References

Verse and translation: Cc. Ādi 8.68
Cc. Ādi 12.82 (translation and purport)

## Sri Kasisvara Pandita

> CC Madhya 10.186
> prabhuke lañā karā'na īśvara daraśana
> āge loka-bhiḍa saba kari' nivāraṇa

Translation: Kāśīśvara used to usher Śrī Caitanya Mahāprabhu into the Jagannātha temple. He would precede the Lord into the crowd and keep the people from touching Him.²

Śrīla Bhaktisiddhānta Sarasvatī Ṭhākura writes in his Anubhāṣya, "Kāśīśvara Gosāñi was one of the contemporaries of Śrī Caitanya Mahāprabhu who was with the Lord in Jagannātha Purī. Also known as Kāśīśvara Paṇḍita, he was a disciple of Īśvara Purī and son of Vāsudeva Bhaṭṭācārya, who belonged to the dynasty of Kāñjilāla Kānu. His surname was Caudhurī. His nephew, his sister's son, who was named Rudra Paṇḍita, was the original priest of Vallabhapura, which is situated about one mile from the Śrīrāmapura railway station in the village of Cātarā. Installed there are the Deities of Rādhā-Govinda and Lord Śrī Caitanya Mahāprabhu. Kāśīśvara Gosāñi was a very strong man, and therefore when Lord Caitanya visited the temple of Jagannātha, he used to protect the Lord from the crowds. Another of his duties was to distribute prasādam to the devotees after kīrtana."³

His arrival at Jagannatha Puri. In the list of prominent devotees at Nīlācala [Jagannātha Purī], Kāśīśvara was the eighteenth and Govinda the nineteenth. They both came to see Caitanya Mahāprabhu at Jagannātha Purī, being thus ordered by Īśvara Purī at the time of his passing away.⁴ Both Kāśīśvara and Govinda were Godbrothers of Śrī Caitanya Mahāprabhu, and thus the Lord duly honored them as soon as they arrived. But because Īśvara Purī had ordered them to give Caitanya Mahāprabhu personal service, the Lord accepted their service.⁵ The next day, Kāśīśvara Gosāñi also came and remained with Śrī Caitanya Mahāprabhu, who received him with great respect.⁶

His service. Govinda cared for the body of Śrī Caitanya Mahāprabhu, whereas Kāśīśvara went in front of the Lord when He went to see Jagannātha in the temple.⁷

His disciple. Govinda Gosāñi, the priest engaged in the service of Lord Govinda in Vṛndāvana, was a disciple of Kāśīśvara Gosāñi. There was no servant more dear to the Govinda Deity.⁸

## References

Verse and translation: Cc. Madhya 10.186
Cc. Ādi 10.142
Cc. Ādi 8.66 (purport)
Cc. Ādi 10.139; also Ādi 10.138, Madhya 1.129, Madhya 1.253
Cc. Ādi 10.140
Cc. Madhya 10.185
Cc. Ādi 10.141
Cc. Ādi 8.66 (translation)

## Concluding Remarks

As all the rivers flow into the sea, all the devotees throughout the country finally came to Śrī Caitanya Mahāprabhu's shelter. Since all the devotees came to Him for shelter, Lord Śrī Caitanya Mahāprabhu showed them all mercy and kept them under His protection.⁹

> CC Madhya 10.189
> ei ta' kahila prabhura vaiṣṇava-milana
> ihā yei śune, pāya caitanya-caraṇa

Translation: Thus I have described the meeting of all the Vaiṣṇavas with Śrī Caitanya Mahāprabhu. Whoever hears this description ultimately attains shelter at His lotus feet.

Sri Bhugarbha Gosvami ki jaya! Sri Kasisvara Pandita ki jaya!

## References

9. Cc. Madhya 10.187, 10.188$a1$, 'ISKCON Juja', current_date, 'Disappearance observances, Damodara month', true, true, 'Bhugarbha, Kasisvara', 7
where not exists (select 1 from public.articles where title = 'Sri Bhugarbha Gosvami and Sri Kasisvara Pandita');

insert into public.articles (title, body, author, article_date, source, published, members_only, match_text, show_days)
select 'Sri Nimbarkacarya', $a2$All glories to Sri Guru and Gauranga.

> CC Antya 2.95
> vaiṣṇava hañā yebā śārīraka-bhāṣya śune
> sevya-sevaka-bhāva chāḍi' āpanāre 'īśvara' māne

Translation: "When a Vaiṣṇava listens to the Śārīraka-bhāṣya, the Māyāvāda commentary upon the Vedānta-sūtra, he gives up the Kṛṣṇa conscious attitude that the Lord is the master and the living entity is His servant. Instead, he considers himself the Supreme Lord."

Purport: Śrī Nimbārka establishes the philosophy of dvaitādvaita-vāda in the Pārijāta-saurabha-bhāṣya...A Vaiṣṇava should study the commentaries on the Vedānta-sūtra written by the four sampradāya-ācāryas, namely Śrī Rāmānujācārya, Madhvācārya, Viṣṇu Svāmī and Nimbārka,¹ for these commentaries are based upon the philosophy that the Lord is the master and that all living entities are His eternal servants. One interested in studying Vedānta philosophy properly must study these commentaries, especially if he is a Vaiṣṇava. These commentaries are always adored by Vaiṣṇavas...

## References

Verse, translation and purport: Cc. Antya 2.95
The four sampradayas: SB 4.28.31; the Kumāra line, later known as Nimbārka: SB 3.12.4, SB 4.22.12; Keśava Kāśmīrī in the Nimbārka succession: Cc. Ādi 16.25; the four sects agreeing on surrender to the Lord: Kṛṣṇa Book 87$a2$, 'ISKCON Juja', current_date, 'Appearance, Kartika Purnima', true, true, 'Nimbarka', 7
where not exists (select 1 from public.articles where title = 'Sri Nimbarkacarya');

insert into public.articles (title, body, author, article_date, source, published, members_only, match_text, show_days)
select 'Sri Krsna Rasayatra', $a3$All glories to Sri Guru and Gauranga.

The time of the rāsa dance. In the Śrīmad-Bhāgavatam it is stated the rāsa dance took place on the full moon night of the śarat season.¹ In this way, the full moon night of śarat season came to an end. The full moon night of Āśvina is called śārad-pūrṇimā. It appears from the statement of Śrīmad-Bhāgavatam that Kṛṣṇa had to wait another year for such a moon before enjoying the rāsa dance with the gopīs. At the age of seven years, He lifted Govardhana Hill. Therefore, the rāsa dance took place during His eighth year.

Not like the dancing of this world. The words used in this connection in the Śrīmad-Bhāgavatam [10.29.1] are bhagavān api. This means that although Kṛṣṇa is the Supreme Personality of Godhead, He has no desire that needs to be fulfilled because He is always full with six opulences. Yet He wanted to enjoy the company of the gopīs. Bhagavān api signifies that this is not like the ordinary dancing of young boys and young girls. The specific word used in the Śrīmad-Bhāgavatam is yogamāyām upāśritaḥ, which means that this dancing with the gopīs is on the platform of yogamāyā, not mahāmāyā. The dancing of young boys and girls within this material world is in the kingdom of mahāmāyā, or the external energy. The rāsa dance of Kṛṣṇa with the gopīs is on the platform of yogamāyā. The difference between the platform of yogamāyā and mahāmāyā is compared in the Caitanya-caritāmṛta to the difference between gold and iron. From the viewpoint of metallurgy, gold and iron are both metals, but the quality is completely different. Similarly, although the rāsa dance and Lord Kṛṣṇa's association with the gopīs appear like the ordinary mixing of young boys and girls, the quality is completely different. The difference is appreciated by great Vaiṣṇavas because they can understand the difference between love of Kṛṣṇa and lust.

A warning. This material world is the perverted reflection of the spiritual world; it is just like the reflection of a tree on the bank of a reservoir of water: the topmost part of the tree is seen as the lowest part. Similarly, parakīya-rasa, when pervertedly reflected in this material world, is abominable. When people, therefore, imitate the rāsa dance of Kṛṣṇa with the gopīs, they simply enjoy the perverted, abominable reflection of the transcendental parakīya-rasa. There is no possibility of enjoying this transcendental parakīya-rasa within the material world. It is stated in the Śrīmad-Bhāgavatam [10.33.30] that one should not imitate this parakīya-rasa even in dream or imagination. Those who do so drink the most deadly poison.

Sri Krsna Rasayatra ki jaya!

## References

Kṛṣṇa Book, chapter 29, "The Rāsa Dance: Introduction"; see also SB 10.29.1$a3$, 'ISKCON Juja', current_date, 'Kartika Purnima', true, true, 'Rasayatra', 7
where not exists (select 1 from public.articles where title = 'Sri Krsna Rasayatra');

insert into public.articles (title, body, author, article_date, source, published, members_only, match_text, show_days)
select 'Katyayani Vrata', $a4$All glories to Sri Guru and Gauranga.

> ŚB 10.22.1
> śrī-śuka uvāca
> hemante prathame māsi
> nanda-vraja-kumārikāḥ
> cerur haviṣyaṁ bhuñjānāḥ
> kātyāyany-arcana-vratam

Translation: Śukadeva Gosvāmī said: During the first month of the winter season, the young unmarried girls of Gokula observed the vow of worshiping goddess Kātyāyanī. For the entire month they ate only unspiced khichrī.¹

The vow. According to Vedic civilization, unmarried girls from ten to fourteen years of age are supposed to worship either Lord Śiva or Goddess Durgā in order to get a nice husband. But the unmarried girls of Vṛndāvana were already attracted by the beauty of Kṛṣṇa. They were, however, engaged in the worship of Goddess Durgā in the beginning of the Hemanta season (just prior to the winter season). The first month of Hemanta is Agrahāyana (October–November), and at that time all the unmarried gopīs of Vṛndāvana began to worship Goddess Durgā with a vow.²

The observance. They first ate haviṣyānna, a kind of food prepared by boiling together mung dāl and rice without any spices or turmeric. According to Vedic injunction, this kind of food is recommended to purify the body before one enacts a ritualistic ceremony. All the unmarried gopīs in Vṛndāvana used to daily worship Goddess Kātyāyanī early in the morning after taking a bath in the river Yamunā. Kātyāyanī is another name for Goddess Durgā. The goddess is worshiped by preparing a doll made of sand from the bank of the Yamunā. It is recommended in the Vedic scriptures that a deity may be made from different kinds of material elements: it can be painted, made of metal, made of jewels, made of wood, earth or stone or can be conceived within the heart of the worshiper. The Māyāvādī philosopher takes all these forms of the deity to be imaginary, but actually they are accepted in the Vedic literatures to be identical with either the Supreme Lord or a respective demigod.

The prayer. The unmarried gopīs used to prepare the deity of Goddess Durgā and worship it with candana pulp, garlands, incense, lamps and all kinds of presentations – fruits, grain and twigs of plants. After worshiping, it is the custom to pray for some benediction. The unmarried girls used to pray with great devotion to Goddess Kātyāyanī, addressing her as follows: "O supreme external energy of the Personality of Godhead, O supreme mystic power, O supreme controller of this material world, O Goddess, please be kind to us and arrange for our marriage with the son of Nanda Mahārāja, Kṛṣṇa."

The purpose of the gopīs' worship. The Vaiṣṇavas generally do not worship any demigods. Śrīla Narottama dāsa Ṭhākura has strictly forbidden all worship of the demigods for anyone who wants to advance in pure devotional service. Yet the gopīs, who are beyond compare in their affection for Kṛṣṇa, were seen to worship Durgā. The worshipers of demigods sometimes mention that the gopīs worshiped Goddess Durgā, but we must understand the purpose of the gopīs. Generally, people worship Goddess Durgā for some material benediction. Here, the gopīs prayed to the goddess to become wives of Lord Kṛṣṇa. The purport is that if Kṛṣṇa is the center of activity, a devotee can adopt any means to achieve that goal. The gopīs could adopt any means to satisfy or serve Kṛṣṇa. That was the superexcellent characteristic of the gopīs. They worshiped Goddess Durgā completely for one month in order to have Kṛṣṇa as their husband. Every day they prayed for Kṛṣṇa, the son of Nanda Mahārāja, to become their husband.

At the Yamunā. Early in the morning, the gopīs used to go to the bank of the Yamunā to take a bath. They would assemble together and, holding one another's hands, loudly sing of the wonderful pastimes of Kṛṣṇa. It is an old system among Indian girls and women that when they take a bath in the river they place their garments on the bank and dip into the water completely naked. The portion of the river where the girls and women bathe was strictly prohibited to any male, and this is still the system. The Supreme Personality of Godhead, knowing the minds of the unmarried young gopīs, blessed them with their desired objective. They had prayed for Kṛṣṇa to become their husband, and Kṛṣṇa wanted to fulfill their desires.

## References

ŚB 10.22.1 (verse and translation)
Kṛṣṇa Book, chapter 22, "Stealing the Garments of the Unmarried Gopī Girls"$a4$, 'ISKCON Juja', current_date, 'Begins with Kesava masa', true, true, 'Katyayani', 7
where not exists (select 1 from public.articles where title = 'Katyayani Vrata');

-- the final Bhugarbha / Kasisvara text (footnote links after each devotee, verse before its translation in the conclusion)
update public.articles set body = $f1$All glories to Sri Guru and Gauranga.

## Sri Bhugarbha Gosvami

> CC Ādi 8.68
> paṇḍita-gosāñira śiṣya — bhūgarbha gosāñi
> gaura-kathā vinā āra mukhe anya nāi

Translation: Bhūgarbha Gosāñi, a disciple of Paṇḍita Gosāñi, was always engaged in topics regarding Lord Caitanya, knowing nothing else.

The eleventh branch of Gadādhara Gosvāmī was Bhūgarbha Gosāñi, and the twelfth was Bhāgavata dāsa. Both of them went to Vṛndāvana and resided there for life.¹

Purport: Bhūgarbha Gosāñi, formerly known as Prema-mañjarī, was a great friend of Lokanātha Gosvāmī, who constructed the temple of Gokulānanda, one of the seven important temples of Vṛndāvana — namely those of Govinda, Gopīnātha, Madana-mohana, Rādhāramaṇa, Śyāmasundara, Rādhā-Dāmodara and Gokulānanda — which are authorized institutions of Gauḍīya Vaiṣṇavas.

## References

Verse and translation: Cc. Ādi 8.68
Cc. Ādi 12.82 (translation and purport)

## Sri Kasisvara Pandita

> CC Madhya 10.186
> prabhuke lañā karā'na īśvara daraśana
> āge loka-bhiḍa saba kari' nivāraṇa

Translation: Kāśīśvara used to usher Śrī Caitanya Mahāprabhu into the Jagannātha temple. He would precede the Lord into the crowd and keep the people from touching Him.²

Śrīla Bhaktisiddhānta Sarasvatī Ṭhākura writes in his Anubhāṣya, "Kāśīśvara Gosāñi was one of the contemporaries of Śrī Caitanya Mahāprabhu who was with the Lord in Jagannātha Purī. Also known as Kāśīśvara Paṇḍita, he was a disciple of Īśvara Purī and son of Vāsudeva Bhaṭṭācārya, who belonged to the dynasty of Kāñjilāla Kānu. His surname was Caudhurī. His nephew, his sister's son, who was named Rudra Paṇḍita, was the original priest of Vallabhapura, which is situated about one mile from the Śrīrāmapura railway station in the village of Cātarā. Installed there are the Deities of Rādhā-Govinda and Lord Śrī Caitanya Mahāprabhu. Kāśīśvara Gosāñi was a very strong man, and therefore when Lord Caitanya visited the temple of Jagannātha, he used to protect the Lord from the crowds. Another of his duties was to distribute prasādam to the devotees after kīrtana."³

His arrival at Jagannatha Puri. In the list of prominent devotees at Nīlācala [Jagannātha Purī], Kāśīśvara was the eighteenth and Govinda the nineteenth. They both came to see Caitanya Mahāprabhu at Jagannātha Purī, being thus ordered by Īśvara Purī at the time of his passing away.⁴ Both Kāśīśvara and Govinda were Godbrothers of Śrī Caitanya Mahāprabhu, and thus the Lord duly honored them as soon as they arrived. But because Īśvara Purī had ordered them to give Caitanya Mahāprabhu personal service, the Lord accepted their service.⁵ The next day, Kāśīśvara Gosāñi also came and remained with Śrī Caitanya Mahāprabhu, who received him with great respect.⁶

His service. Govinda cared for the body of Śrī Caitanya Mahāprabhu, whereas Kāśīśvara went in front of the Lord when He went to see Jagannātha in the temple.⁷

His disciple. Govinda Gosāñi, the priest engaged in the service of Lord Govinda in Vṛndāvana, was a disciple of Kāśīśvara Gosāñi. There was no servant more dear to the Govinda Deity.⁸

## References

Verse and translation: Cc. Madhya 10.186
Cc. Ādi 10.142
Cc. Ādi 8.66 (purport)
Cc. Ādi 10.139; also Ādi 10.138, Madhya 1.129, Madhya 1.253
Cc. Ādi 10.140
Cc. Madhya 10.185
Cc. Ādi 10.141
Cc. Ādi 8.66 (translation)

## Concluding Remarks

As all the rivers flow into the sea, all the devotees throughout the country finally came to Śrī Caitanya Mahāprabhu's shelter. Since all the devotees came to Him for shelter, Lord Śrī Caitanya Mahāprabhu showed them all mercy and kept them under His protection.⁹

> CC Madhya 10.189
> ei ta' kahila prabhura vaiṣṇava-milana
> ihā yei śune, pāya caitanya-caraṇa

Translation: Thus I have described the meeting of all the Vaiṣṇavas with Śrī Caitanya Mahāprabhu. Whoever hears this description ultimately attains shelter at His lotus feet.

Sri Bhugarbha Gosvami ki jaya! Sri Kasisvara Pandita ki jaya!

## References

9. Cc. Madhya 10.187, 10.188$f1$, source = 'Disappearance observances, Damodara month', match_text = 'Bhugarbha, Kasisvara' where title = 'Sri Bhugarbha Gosvami and Sri Kasisvara Pandita';
