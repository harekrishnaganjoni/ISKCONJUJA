-- ============================================================
-- Songs & Prayers: eight more standard prayers, added HIDDEN (unpublished) so you can check each one.
-- Run once after SQL 39. Then open Admin > Songs & prayers, check the words against your own copy,
-- and tick "Show to members" on the ones you approve. Safe to re-run (skips titles already there).
-- Meanings are short plain summaries written for us, not a translation.
-- ============================================================
insert into public.songbook (category, title, body, meaning, source, sort_order, published)
select v.category, v.title, v.body, v.meaning, v.source, v.sort_order, false
from (values
 ('Prayers','Sri Krishna pranama',
  E'he krsna karuna-sindho\ndina-bandho jagat-pate\ngopesa gopika-kanta\nradha-kanta namo ''stu te',
  'O Krishna, ocean of mercy, friend of the fallen, Lord of the universe, master of the cowherds and beloved of the gopis and of Radharani, I offer my respects to You.',NULL,70),
 ('Prayers','Sri Radha pranama',
  E'tapta-kancana-gaurangi\nradhe vrndavanesvari\nvrsabhanu-sute devi\npranamami hari-priye',
  'I offer my respects to Radharani, whose complexion is like molten gold, the queen of Vrindavana, daughter of King Vrsabhanu, who is very dear to Lord Hari.',NULL,80),
 ('Prayers','Sri Nrsimha pranama',
  E'namas te narasimhaya\nprahladahlada-dayine\nhiranyakasipor vakshah-\nsila-tanka-nakhalaye',
  'I offer my respects to Lord Narasimha, who gives joy to Prahlada Maharaja and whose nails are like chisels on the stone-like chest of the demon Hiranyakasipu.',NULL,90),
 ('Prayers','Nrsimha protection prayer',
  E'ito nrsimhah parato nrsimho\nyato yato yami tato nrsimhah\nbahir nrsimho hrdaye nrsimho\nnrsimham adim saranam prapadye',
  'Lord Nrsimha is here and Lord Nrsimha is there. Wherever I go, Lord Nrsimha is there. He is outside and He is in the heart. I take shelter of Nrsimha, the origin of all.',NULL,100),
 ('Prayers','Sri Rupa prayer',
  E'sri-caitanya-mano-''bhistam\nsthapitam yena bhu-tale\nsvayam rupah kada mahyam\ndadati sva-padantikam',
  'When will Srila Rupa Gosvami, who established in the world the desire of Lord Caitanya, give me shelter at his lotus feet?','Srila Svarupa Damodara Gosvami',110),
 ('Songs','Prasadam prayer (Sarira avidya-jal)',
  E'sarira avidya-jal, jodendriya tahe kal\njive phele visaya-sagore\ntara madhye jihva ati, lobhamoy sudurmati\ntake jeta kathina samsare\n\nkrsna baro dayamoy, karibare jihva jay\nsva-prasad-anna dilo bhai\nsei annamrta khao, radha-krsna-guna gao\npreme dako caitanya-nitai',
  'This body is a net of ignorance and the senses are its dangerous ropes, throwing us into the ocean of material desires. The tongue is the hardest sense to conquer. Krishna is very kind: to help us conquer the tongue He gave us His own prasadam. Taking it, sing the glories of Radha and Krishna and call out in love to Caitanya and Nitai.','Srila Bhaktivinoda Thakura',120),
 ('Songs','Sri Guru-vandana (first verse)',
  E'sri-guru-carana-padma, kevala-bhakati-sadma\nvando mui savadhana mate\njahara prasade bhai, e bhava toriya jai\nkrsna-prapti hoy jaha ha''te',
  'I bow with great care to the lotus feet of my spiritual master, the source of pure devotion. By his mercy we cross over this material ocean and attain Krishna.','Srila Narottama Dasa Thakura',130)
) as v(category,title,body,meaning,source,sort_order)
where not exists (select 1 from public.songbook s where s.title = v.title);
