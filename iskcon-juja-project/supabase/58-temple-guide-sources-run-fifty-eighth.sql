-- 58. Temple guide: Srila Prabhupada's own words, with their sources, where the guide had none.
-- Adds text only; nothing you wrote is removed. Safe to run twice. Run it in Supabase > SQL Editor.
begin;

create or replace function pg_temp.guide_add(p_title text, p_line text, p_new text, p_before boolean default false) returns void language plpgsql as $f$
declare nl text := chr(13) || chr(10); new_text text := replace(p_new, chr(10), chr(13) || chr(10)); first_line text := split_part(p_new, chr(10), 1); n int;
begin
  select count(*) into n from public.temple_program where title = p_title and position(p_line in details) > 0;
  if n <> 1 then raise exception 'Nothing was changed: the line "%" was not found in "%".', left(p_line, 60), p_title; end if;
  update public.temple_program set details = case when p_before then replace(details, p_line, new_text || nl || p_line) else replace(details, p_line, p_line || nl || new_text) end
  where title = p_title and position(case when p_before then first_line else p_line || nl || first_line end in details) = 0;
end $f$;

select pg_temp.guide_add($q$The seven aratis of the day$q$, $q$- The process is given in the scriptures, so that we do not speculate. It is also flexible, according to our ability.$q$,
$q$> every living entity is constitutionally a servant of the Lord.
>— Srila Prabhupada, Caitanya-caritamrta Adi-lila 8.78, purport
> A devotee constantly engaged in Deity worship according to the rules and regulations laid down in the śāstras and given by the spiritual master realizes gradually that he is in direct contact with the Supreme Personality of Godhead.
>— Srila Prabhupada, Caitanya-caritamrta Madhya-lila 13.139, purport
> Anyone can offer Kṛṣṇa according to his capacity.
>— Srila Prabhupada, Lecture on Bhagavad-gita, Calcutta, 9 March 1972$q$);

select pg_temp.guide_add($q$Temple etiquette (before you enter)$q$, $q$Slippers should not be worn in any areas of the temple where shoes are not allowed.$q$,
$q$> Shoes and slippers should be removed before entering the temple.
>— Srila Prabhupada, Caitanya-caritamrta Madhya-lila 24.336, purport$q$);

select pg_temp.guide_add($q$Temple etiquette (before you enter)$q$, $q$Women: saree (head covered at least in the presence of the Deities and sanyassis).$q$,
$q$> Householders may wear dhotis in the Temple, or as they like, but not of the saffron color. They may wear white, yellow, or whatever.
>— Srila Prabhupada, letter, San Francisco, 12 March 1968$q$);

select pg_temp.guide_add($q$Temple etiquette (before you enter)$q$, $q$Men and women should dance in separate portions of the temple.$q$,
$q$> whenever there is some meeting, the women are sitting separately; men are sitting separately. This is required.
>— Srila Prabhupada, Lecture on Srimad-Bhagavatam, Bombay, 17 April 1976$q$);

select pg_temp.guide_add($q$Temple etiquette (before you enter)$q$, $q$When you enter the temple room, first offer obeisances (bow down) to Srila Prabhupada.$q$,
$q$> One should offer obeisances as soon as he sees the Deity.
>— Srila Prabhupada, Caitanya-caritamrta Madhya-lila 24.336, purport$q$);

select pg_temp.guide_add($q$Temple etiquette (before you enter)$q$, $q$All other talks should be conducted outside the temple room.$q$,
$q$> One should not spread his legs before the Deity.
>— Srila Prabhupada, The Nectar of Devotion, ch. 8
> One should not talk with others before the Deity.
>— Srila Prabhupada, The Nectar of Devotion, ch. 8$q$);

select pg_temp.guide_add($q$Temple etiquette (before you enter)$q$, $q$Only fragrant and uncontaminated flowers should be offered.$q$,
$q$> Useless flowers without any fragrance should not be offered.
>— Srila Prabhupada, The Nectar of Devotion, ch. 8$q$);

select pg_temp.guide_add($q$Temple etiquette (before you enter)$q$, $q$Whether you're a new visitor or a regular worshipper, everyone is welcome to take part.$q$,
$q$> we do not prohibit anyone to come within the Temple, everyone is welcome.
>— Srila Prabhupada, letter, Los Angeles, 5 February 1970$q$);

select pg_temp.guide_add($q$Evening class and reading$q$, $q$The evening class is on Bhagavad-gītā.$q$,
$q$> Exactly like this you can sit down in the evening and talk about the Bhagavad-gītā
>— Srila Prabhupada, Lecture on Bhagavad-gita, Bombay, 20 December 1975
> performing Kirtana at least twice daily, morning and evening, discussion on Bhagavad-gita, and Srimad-Bhagavatam in the class
>— Srila Prabhupada, letter, Hawaii, 9 March 1969$q$);

select pg_temp.guide_add($q$Prema-dhvani: the calls of glorification$q$, $q$## The form for departed acaryas$q$,
$q$## The names in lines 7 to 14
> Haridāsa Ṭhākura is known as nāmācārya because it is he who preached the glories of chanting hari-nāma, the holy name of God.
>— Srila Prabhupada, Caitanya-caritamrta Antya-lila 11.25, purport
> Śrīmatī Rādhikā is very dear to Lord Kṛṣṇa, and similarly Her ponds, namely, Śyāma-kuṇḍa and Rādhā-kuṇḍa, are also very dear to the Supreme Personality of Godhead.
>— Srila Prabhupada, Caitanya-caritamrta Adi-lila 7.18-19, purport
> Govardhana Hill itself is identical with Gopāla
>— Srila Prabhupada, Caitanya-caritamrta Antya-lila 13.39, purport
> Vṛndāvana-dhāma is made of transcendental touchstone. Its entire surface is the source of all valuable jewels, and the cintāmaṇi stone is used to decorate the lotus feet of the maidservants of Vṛndāvana.
>— Srila Prabhupada, Caitanya-caritamrta Madhya-lila 14.221, translation
> Navadvīpa means “nine islands.”
>— Srila Prabhupada, Caitanya-caritamrta Adi-lila 13.30, purport
> Hari is situated at Māyāpur, Lord Caitanya’s birth site.
>— Srila Prabhupada, Caitanya-caritamrta Madhya-lila 20.217, purport
> Jagannatha means the Lord of the universe. That is Krishna.
>— Srila Prabhupada, letter, Los Angeles, 28 July 1969
> The existence of mother Ganges begins from the lotus feet of the Lord.
>— Srila Prabhupada, Caitanya-caritamrta Adi-lila 16.80, translation
> The part of the Ganges which flows through Hastināpura to the area of Vṛndāvana is called the Yamunā because it is sanctified by the transcendental pastimes of Lord Kṛṣṇa.
>— Srila Prabhupada, Krsna Book, ch. 68
> Tulasi Devi is a pure devotee of Krishna and she should be treated with the same respect given to all Krishna's pure devotees.
>— Srila Prabhupada, letter, Bombay, 6 January 1972
> Bhakti Devi is the expansion of Srimati Radharani.
>— Srila Prabhupada, letter, Los Angeles, 31 January 1969
$q$, true);

-- The source of two Siksastakam paragraphs (chapter 9, "Cleansing the Heart").
update public.temple_program set details = replace(details, $q$My real business is how to elevate myself-as a spirit soul-to the spiritual world, back to home, back to Godhead."$q$, $q$My real business is how to elevate myself-as a spirit soul-to the spiritual world, back to home, back to Godhead." (SP: Civilization and Transcendence)$q$)
where title = $q$Siksastakam$q$ and position($q$My real business is how to elevate myself-as a spirit soul-to the spiritual world, back to home, back to Godhead." (SP: Civilization and Transcendence)$q$ in details) = 0;

update public.temple_program set details = replace(details, $q$the first installment of benefit is the cleansing of the heart. Ceto-darpana-marjanam.$q$, $q$the first installment of benefit is the cleansing of the heart. Ceto-darpana-marjanam. (SP: Civilization and Transcendence)$q$)
where title = $q$Siksastakam$q$ and position($q$the first installment of benefit is the cleansing of the heart. Ceto-darpana-marjanam. (SP: Civilization and Transcendence)$q$ in details) = 0;

-- The line numbers of the word table, to match the Prema-dhvani as it stands in the songbook.
update public.temple_program set details = replace(details, $q$| 17 | hari-nāma$q$, $q$| 15 | hari-nāma$q$) where title = $q$Prema-dhvani: the calls of glorification$q$;
update public.temple_program set details = replace(details, $q$| 17 | saṅkīrtana$q$, $q$| 15 | saṅkīrtana$q$) where title = $q$Prema-dhvani: the calls of glorification$q$;
update public.temple_program set details = replace(details, $q$| 18 | samavetā$q$, $q$| 16 | samavetā$q$) where title = $q$Prema-dhvani: the calls of glorification$q$;
update public.temple_program set details = replace(details, $q$| 18 | bhakta-vṛnda$q$, $q$| 16 | bhakta-vṛnda$q$) where title = $q$Prema-dhvani: the calls of glorification$q$;
update public.temple_program set details = replace(details, $q$| 19 | Gaura-prema$q$, $q$| 17 | Gaura-prema$q$) where title = $q$Prema-dhvani: the calls of glorification$q$;
update public.temple_program set details = replace(details, $q$| 19 | Hari haribol$q$, $q$| 17 | Hari haribol$q$) where title = $q$Prema-dhvani: the calls of glorification$q$;
update public.temple_program set details = replace(details, $q$| 20 | Hare$q$, $q$| 18 | Hare$q$) where title = $q$Prema-dhvani: the calls of glorification$q$;
update public.temple_program set details = replace(details, $q$| 20 | Kṛṣṇa$q$, $q$| 18 | Kṛṣṇa$q$) where title = $q$Prema-dhvani: the calls of glorification$q$;
update public.temple_program set details = replace(details, $q$| 20 | Rāma$q$, $q$| 18 | Rāma$q$) where title = $q$Prema-dhvani: the calls of glorification$q$;
update public.temple_program set details = replace(details, $q$| 13 to 14 | mayī$q$, $q$| 13 | mayī$q$) where title = $q$Prema-dhvani: the calls of glorification$q$;
update public.temple_program set details = replace(details, $q$| 15 to 16 | devī$q$, $q$| 14 | devī$q$) where title = $q$Prema-dhvani: the calls of glorification$q$;
update public.temple_program set details = replace(details, $q$there is sometimes reading$q$, $q$There is sometimes reading$q$) where title = $q$Evening class and reading$q$;

commit;

select title, length(details) as letters from public.temple_program order by sort_order;
