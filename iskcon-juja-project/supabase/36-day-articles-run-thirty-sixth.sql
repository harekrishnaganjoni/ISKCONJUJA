-- ============================================================
-- ISKCON JUJA: articles for members, shown on a Vaishnava calendar day (run once in the Supabase SQL Editor; safe to re-run)
--   members_only  the article is only for signed-in members (never shown on the public site)
--   match_text    shown on the member dashboard on the days whose calendar name contains one of these words
--                 (comma separated, e.g. "Bhugarbha, Kasisvara"; matches the name of an appearance, disappearance, festival or ekadasi)
-- Also adds the first article (Sri Bhugarbha Gosvami and Sri Kasisvara Pandita).
-- ============================================================
alter table public.articles add column if not exists members_only boolean not null default false;
alter table public.articles add column if not exists match_text text;

drop policy if exists "articles public read" on public.articles;
create policy "articles public read" on public.articles for select
  using ((published = true and (members_only = false or public.is_member())) or public.is_admin());

insert into public.articles (title, body, author, article_date, source, published, members_only, match_text)
select 'Sri Bhugarbha Gosvami and Sri Kasisvara Pandita',
$art$All glories to Sri Guru and Gauranga.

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

9. Cc. Madhya 10.187, 10.188$art$,
 'Disappearance observances, Damodara month', current_date, 'Sri Caitanya-caritamrta', true, true, 'Bhugarbha, Kasisvara'
where not exists (select 1 from public.articles where title = 'Sri Bhugarbha Gosvami and Sri Kasisvara Pandita');
