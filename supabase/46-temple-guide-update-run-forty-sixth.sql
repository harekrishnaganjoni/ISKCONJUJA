-- SQL 46: more prema-dhvani word meanings (plain meanings of the words; edit anything you do not like in Admin). Run after SQL 45. Safe to re-run.
begin;
update public.temple_program set details=replace(details,$v46$##+ Where it is called in the day
$v46$,$v46$##+ More word meanings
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
$v46$) where title=$v46$Prema-dhvani: the calls of glorification$v46$ and details not like $v46$%More word meanings%$v46$;
commit;
