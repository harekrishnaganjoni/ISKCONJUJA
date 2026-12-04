-- SQL 44: adds the Tulasi pranama (your text) to the songbook, and links the songs that already exist in the book into the temple guide. Run after SQL 43. Safe to re-run.
begin;
insert into public.songbook (title,section,author_group,note,stanzas,purport,temple_order,sort_order,source,published) select $v44$Śrī Tulasī-praṇāma$v44$,'pranama','Pranama mantras',$v44$Some people say krsna-bhakti and others visnu-bhakti.$v44$,$v44$[{"n": "1", "text": "(oṁ) vṛndāyai tulasī-devyai priyāyai keśavasya ca\nkṛṣṇa-bhakti-prade devi satyavatyai namo namaḥ", "tr": {"en": "I offer my repeated obeisances unto Vṛndā, Śrīmatī Tulasī-devī, who is very dear to Lord Keśava. O goddess, you bestow devotional service to Kṛṣṇa and you possess the highest truth."}}, {"n": "2", "text": "yāni kāni ca pāpāni brahma-hatyādikāni ca\ntāni tāni praṇaśyanti pradakṣiṇaḥ pade pade", "tr": {"en": "“Those who circumambulate Śrīmatī Tulasī-devī step by step destroy whatever sins they have committed, even the killing of a brāhmaṇa.”"}}]$v44$::jsonb,$v44$vrndayai--unto Vrnda; tulasi-devyai--unto Tulasi Devi; priyayai--who is dear; kesavasya--to Lord Kesava; ca--and; krsna-bhakti--devotional service to Lord Krsna; prade--who bestows; devi--O goddess; satya-vatyai--unto Satyavati; namah namah--repeated obeisances.$v44$,9,9,'Given by the temple (word-for-word as supplied by the owner)',true where not exists (select 1 from public.songbook where title=$v44$Śrī Tulasī-praṇāma$v44$);
update public.temple_program set details=replace(details,$v44$Vrindayai tulasi devyai ...
$v44$,$v44$@song Śrī Tulasī-praṇāma
$v44$) where title=$v44$Tulasi arati and Siksastakam$v44$ and details not like $v44$%@song Śrī Tulasī-praṇāma%$v44$;
update public.temple_program set details=replace(details,$v44$##+ Why we worship Tulasi-devi
$v44$,$v44$##+ Why we worship Tulasi-devi
> Tulasi is auspicious in all respects. Simply by seeing, simply by touching, simply by remembering, simply by praying to, simply by bowing before, simply by hearing about, or simply by sowing this tree, there is always auspiciousness. Anyone who comes in touch with the Tulasi tree in the above mentioned ways lives eternally in the spiritual world.
>— Srila Prabhupada, The Nectar of Devotion
$v44$) where title=$v44$Tulasi arati and Siksastakam$v44$ and details not like $v44$%simply by sowing this tree%$v44$;
update public.temple_program set details=replace(details,$v44$This closes the Mangala-arati program.
$v44$,$v44$This closes the Mangala-arati program.
@song Srī Vaiṣṇava Praṇāma
$v44$) where title=$v44$Tulasi arati and Siksastakam$v44$ and details not like $v44$%@song Srī Vaiṣṇava Praṇāma%$v44$;
update public.temple_program set details=replace(details,$v44$##+ The mangala-arati song
$v44$,$v44$##+ The mangala-arati song (Gurvastaka)
$v44$) where title=$v44$Mangala-arati$v44$ and details not like $v44$%Gurvastaka)%$v44$;
update public.temple_program set details=replace(details,$v44$sung by Yamuna-devi) is played.
$v44$,$v44$sung by Yamuna-devi) is played.
@song Isvara Parama Krsna
$v44$) where title=$v44$Sringara darshan and Guru-puja$v44$ and details not like $v44$%@song Isvara Parama Krsna%$v44$;
update public.temple_program set details=replace(details,$v44$- Mangalacarana
@song Jaya Radha Madhava
$v44$,$v44$- Mangalacarana

##+ Jaya Radha Madhava
@song Jaya Radha Madhava

##+ Om namo bhagavate vasudevaya
@song Krsna Tattva

##+ Mangalacarana
@song Mańgalācaraṇa
$v44$) where title=$v44$Srimad-Bhagavatam class$v44$ and details not like $v44$%@song Krsna Tattva%$v44$;
commit;
