-- SQL 51: (1) Srimad-Bhagavatam class: only "Om namo bhagavate vasudevaya" (not the whole Krsna Tattva song).
-- (2) Sringara arati: when the curtains open only Brahma-samhita 5.30 and 5.32 (Yamuna-devi recording) are shown.
-- Run after SQL 50. Safe to re-run.
begin;
update public.temple_program set
 details=replace(details,$v51$##+ Om namo bhagavate vasudevaya
@song Krsna Tattva$v51$,$v51$##+ Om namo bhagavate vasudevaya
oṁ namo bhagavate vāsudevāya$v51$)
where title=$v51$Srimad-Bhagavatam class$v51$ and details like $v51$%@song Krsna Tattva%$v51$;

insert into public.songbook (title,section,author_group,note,stanzas,temple_order,sort_order,source,published)
select $v51$Brahma-samhita 5.30 and 5.32$v51$,'temple',a.author_group,
 $v51$Verses 30 and 32 of Brahma-samhita chapter 5, sung by Yamuna-devi.$v51$,
 jsonb_build_array(
  jsonb_set(replace(((a.stanzas->2)::text),'\u0002',' ')::jsonb,'{n}','"30"'),
  jsonb_set(replace(((a.stanzas->4)::text),'\u0002',' ')::jsonb,'{n}','"32"')),
 a.temple_order,a.sort_order,a.source,true
from public.songbook a where a.title=$v51$Isvara Parama Krsna$v51$
 and not exists (select 1 from public.songbook where title=$v51$Brahma-samhita 5.30 and 5.32$v51$);

update public.temple_program set
 details=replace(details,$v51$The curtains open for darshan while "Govinda adi purusa" (Brahma-samhita, sung by Yamuna-devi) is played.
@song Isvara Parama Krsna$v51$,$v51$When the curtains open, only verses 30 and 32 of the Brahma-samhita are said. They were sung by Yamuna-devi, and the recording is played while we take darshan and offer obeisances.
@song Brahma-samhita 5.30 and 5.32$v51$)
where title=$v51$Sringara darshan and Guru-puja$v51$ and details like $v51$%@song Isvara Parama Krsna%$v51$;
commit;
