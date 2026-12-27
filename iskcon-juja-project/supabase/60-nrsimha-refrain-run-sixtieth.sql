-- 60. (1) The refrain "Jaya Nrsimha Sri Nrsimha" as its own song.  (2) Temple guide: evening and midday times,
-- dress in general words, prasadam songs in the owner's order, Prema-dhvani after every program, Narasimha prayer after every arati he named.
-- Safe to run twice. Run it in Supabase > SQL Editor.

-- 1. The refrain (Caitanya-caritamrta Madhya 8.5). Its translation stays as it is.
update public.songbook set
  official_name = 'Jaya Nrsimha Sri Nrsimha (refrain)',
  book = 'Brahmanda Purana/Caitanya Caritamrta',
  stanzas = jsonb_set(stanzas, '{0,text}', to_jsonb('jaya nṛsiṁha śrī nṛsiṁha' || chr(10) || 'jaya jaya nṛsiṁha (deva)' || chr(10) || 'prahlādeśa jaya' || chr(10) || 'padmā-mukha-padma-bhṛṅga'))
where title = 'Jaya Narasimha Sri Narasimha' and jsonb_array_length(stanzas) = 1;

-- 2. Dress: one paragraph for everyone
update public.temple_program set details = regexp_replace(details, 'Women: saree .*?Avoid sagging\.',
  'A dhoti or saree is a must for Deity seva. Otherwise, wear modest clothing: no shorts, vests, miniskirts, minidresses or other revealing clothes, and no caps (marvins are allowed). Loose clothing is advisable for sitting in the lotus position.')
where title = 'Temple etiquette (before you enter)';

-- 3. Prasadam: Maha Prasade Govinde first, then Sarira Avidya Jala
update public.temple_program set details = regexp_replace(details, '@song Sarira Avidya Jala\s+@song Maha Prasade Govinde',
  '@song Maha Prasade Govinde' || chr(13) || chr(10) || '@song Sarira Avidya Jala')
where title = 'Breakfast prasadam';

-- 4. Raja-bhoga: the Bhoga-arati song at 12:00 with the curtains closed, Yasomati Nandana at 12:30 when they open
update public.temple_program set time_text = '12:00 - 1:00 PM',
  steps = array_to_string(array['Bhoga-arati song, during the bhoga offering', 'Yasomati Nandana, when the curtains open at 12:30', 'Srila Prabhupada pranati, Panca-tattva and maha-mantra', 'Prema-dhvani', 'Narasimha prayer'], chr(13) || chr(10)),
  details = case when details like '%Bhaja Bhakata Vatsala%' then details else replace(details, '##+ The Raja-bhoga arati song',
    '##+ The Bhoga-arati song (during the bhoga offering)' || chr(13) || chr(10) || '@song Bhaja Bhakata Vatsala' || chr(13) || chr(10) || chr(13) || chr(10) || '##+ The Raja-bhoga arati song') end
where title = 'Raja-bhoga arati';

-- 5. Evening: Tulasi puja 6:45, Gaura-arati 7:00
update public.temple_program set time_text = 'EVENING PROGRAM 6:45 - 7:00 PM' where title = 'Evening Tulasi puja';
update public.temple_program set time_text = '7:00 - 7:30 PM',
  steps = array_to_string(array['The Gaura-arati song is sung with kirtana', 'Srila Prabhupada pranati, Panca-tattva and maha-mantra', 'Prema-dhvani', 'Narasimha prayer'], chr(13) || chr(10))
where title = 'Gaura-arati';
update public.temple_program set
  steps = array_to_string(array['The Sayana arati is offered', 'The song is sung', 'Srila Prabhupada pranati, Panca-tattva and maha-mantra', 'Prema-dhvani', 'Narasimha prayer'], chr(13) || chr(10))
where title = 'Sayana arati';

-- 6. Prema-dhvani after every program
update public.temple_program set details = rtrim(details, chr(13) || chr(10) || ' ') || chr(13) || chr(10) || chr(13) || chr(10) || '##+ Prema-dhvani' || chr(13) || chr(10) || '@songopen Prema-dhvani' || chr(13) || chr(10)
where title in ('Raja-bhoga arati', 'Sayana arati', 'Sringara darshan and Guru-puja') and details not like '%@songopen Prema-dhvani%';
update public.temple_program set steps = rtrim(steps, chr(13) || chr(10) || ' ') || chr(13) || chr(10) || 'Prema-dhvani'
where title = 'Sringara darshan and Guru-puja' and steps not like '%Prema-dhvani%';

-- 7. The Narasimha prayer after Yasomati Nandana, Gaura-arati and Sayana arati
update public.temple_program set details = rtrim(details, chr(13) || chr(10) || ' ') || chr(13) || chr(10) || chr(13) || chr(10) || '##+ Narasimha prayer' || chr(13) || chr(10) || '@song Namaste Narasimhaya' || chr(13) || chr(10)
where title in ('Raja-bhoga arati', 'Gaura-arati', 'Sayana arati') and details not like '%Namaste Narasimhaya%';

-- Check: 8 rows, and "ok" in every row
select title, time_text,
  case when title = 'Temple etiquette (before you enter)' and details like '%miniskirts%' and details not like '%Women: saree%' then 'ok'
       when title = 'Breakfast prasadam' and position('Maha Prasade' in details) < position('Sarira Avidya' in details) then 'ok'
       when title = 'Evening Tulasi puja' and time_text like '%6:45%' then 'ok'
       when title = 'Sringara darshan and Guru-puja' and details like '%@songopen Prema-dhvani%' then 'ok'
       when title in ('Raja-bhoga arati', 'Gaura-arati', 'Sayana arati') and details like '%Namaste Narasimhaya%' and steps like '%Narasimha prayer%' then 'ok'
       else 'NOT DONE' end as result
from public.temple_program
where title in ('Temple etiquette (before you enter)', 'Breakfast prasadam', 'Evening Tulasi puja', 'Raja-bhoga arati', 'Gaura-arati', 'Sayana arati', 'Sringara darshan and Guru-puja')
union all
select official_name, '', case when stanzas -> 0 ->> 'text' like 'jaya nṛsiṁha%' then 'ok' else 'NOT DONE' end from public.songbook where title = 'Jaya Narasimha Sri Narasimha';
