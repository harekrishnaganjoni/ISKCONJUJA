## 0. NON-NEGOTIABLE OWNER RULES (read first, apply to everything)

- **ALL ISKCON DOCUMENTS MUST HAVE THE FULL NAME AND TITLE OF HDG SRILA A.C. BHAKTIVEDANTA SWAMI PRABHUPADA AS THE FOUNDER-ACHARYA** ("ISKCON Founder-Acharya, His Divine Grace A.C. Bhaktivedanta Swami Prabhupada"). This covers business cards, fliers, pamphlets, posters, and any printed or shareable page we make. **His likeness must be larger and more prominent than any other person's likeness** on the same document. His title is right-aligned next to his picture (it points to him).
- **ALWAYS INCLUDE THE HARE KRISHNA MAHA-MANTRA in every document we make (printed songs, fliers, pamphlets, pictures, guides), in fine print if need be:** "Hare Krishna Hare Krishna Krishna Krishna Hare Hare / Hare Rama Hare Rama Rama Rama Hare Hare" (owner rule, 2 Dec 2026).
- Any file the owner is asked to run or use must be attached **in the same chat message**, never only mentioned or stored in the project.
- The owner does not want coloured backgrounds printed: printable designs default to an ink-saving (light background) version.
- Work in the order of docs/WORKPLAN.md, easy items first; answer questions first.
- **Always read this WORKPLAN (and the README) before answering any status or "what is pending" question. An answer given without reading it is not valid.**
- **Do not keep asking about past things.** If the owner has not answered, assume it is done (SQL files run, approvals done, etc.).
- Public contact details on the website stay exactly as they are (owner, 21 Nov 2026).
- Owner will not discuss: BBT permission, peacock-feather image, quote-image approvals. Do not raise them again.


---

## ORDER OF WORK (owner, 27 Dec 2026). Smaller items first, larger last; what the launch needs first, the rest as updates. New ideas go at the end: never start one while something above it is open.
1. DONE 27 Dec, live and checked: small tab icon, header photo and banners; handwriting fonts on our own site; tools/ and worker/ hidden from the public; book search shows results as it goes (search inside a book, or the whole library); README brought up to date.
2. DONE 27 Dec, live and checked: script and style links carry a version (tools/stamp_versions.py; run it after ANY change to a .js or .css file). The optional .github/workflows/site-check.yml is not installed: remind the owner at the end of the project.
3. DONE 27 Dec, live and checked: songs page opens from a copy kept in the browser; on the first visit titles come first, then the words.
4. DONE 27 Dec, live and checked: database backups with a button on Admin > Overview (backup.js), which reminds after 30 days, and tools/restore_backup.py to put rows back. It is made by hand; an automatic copy would need a private place to keep it (owner to decide, not urgent).
   Same push: obvious hints removed, swipe between chapters as well as verses, verse numbers are real links for the keyboard, public addresses corrected for Google.
5. DONE 27 Dec, live and checked: Sri Namamrta (shelf "Compilations"). The converter now keeps Bhakti-rasamrta and Nectar of Devotion apart, and a book's address follows its file name so it never changes. Still do NOT upload the Desktop media-books folder: it was made before this fix.
   Daily excerpt of Sri Namamrta: CORRECTED BY THE OWNER 28 Dec 2026: it belongs to the TEMPLE PROGRAM only, after Siksastakam (songbook.js, section "Reading from Sri Namamrta"). It is not in Books and not on the dashboard; in Books, Sri Namamrta is a book like the others. Those who do not follow the temple program get it only if they later choose the book for a reading plan (item 12). One excerpt a day, in order, Part One to Part Five, 1061 excerpts, then again from the start. PERSONAL: each member has their own place, which moves only when they press "Done", so skipped days lose nothing. The place is kept in the browser and in the member's own account (user_metadata.reading). The cut-up is daily.json, made by convert_namamrta.py. Old links to books.html#daily open it in the temple program.
6. BUILT 28 Dec: book covers and new books are added in Admin > Books (SQL 62). The owner adds the ORIGINAL book cover pictures (decided 28 Dec; no made-up covers). Still to add by the owner: Mukunda-mala-stotra, Narada-bhakti-sutra, Summary of Caitanya-caritamrta.
   BUILT 28 Dec: the admin portal in eight sections (owner approved the list). Weekly programs could not be saved before (two forms had the same id): corrected.
   Images site: a GitHub helper (.github/workflows/pictures.yml in iskcon-images) makes pictures light and previews small; the owner adds it.
7. Temple guide: gaps listed and mostly filled 27 Dec. SQL 58 (temple-guide-sources) adds Srila Prabhupada's words with sources to the purpose of arati, etiquette (with a dhoti quote for men), prema-dhvani names, Siksastakam and the evening class, and corrects the line numbers of the word table. Run by the owner and checked on the site 27 Dec.
   SQL 59 (after 58): the owner's line on dress for men, closing of the temple at 8:30 PM after Sayana arati, the 15-verse Jaya Nrsimha Sri Nrsimha, and his text with word for word for the Nrsimha Kavaca Bija Mantra. Only typing errors, spacing and dots were corrected, checked against sanskritdocuments.org (hymn no. 4), CC Madhya 8.5 and the songbook. Other readings left as he gave them: verse 9 mahanadah (there: mahanandah), verse 10 sarva-yantra (there: sarva-mantra). Run by the owner and checked on the site 27 Dec. SQL 60: the refrain as its own song, dress in general words, times (Raja-bhoga 12:00 closed and 12:30 open, evening Tulasi puja 6:45, Gaura-arati 7:00), prasadam order, Narasimha prayer after each arati. Waiting for the owner to run it.
   No source found for: leather, only a special cloth for flowers. The guide shows the blocks in time order by itself (progorder.js).
8. DONE 27 Dec, live and checked: the printed booklet, 24 pages, one version for everyone (the owner dropped the 28-page one as redundant). Cover: plain ISKCON logo with the full name, Temple Program, the owner's kirtan picture, Srila Prabhupada at the bottom right beside his name and title. No ISKCON Juja logo in the booklet (other printouts keep it). Back cover: Chanting Japa; inside it the prasadam prayers (Maha Prasade Govinde first, then Jay Nimai! Jay Nitai!, Pancatattva and maha-mantra). The last numbered page, after Radhika Stava, is the Narasimha prayer with the refrain and the Bija Mantra; songs refer to page 1, the Prema-dhvani page and the Narasimha page. Mangalacarana is in full. Nothing new without asking. File: booklets/temple-program-booklet.pdf.
9. SHELVED by the owner 28 Dec 2026 (the image prompts did not give good pictures; do not raise it until the owner does). Wallpapers. Owner's idea: like the Windows wallpaper with an "About this image" link; each picture of Krishna links to a book or story about it.
10. BUILT 28 Dec, approved by the owner: the App guide (tour.js), an optional first-use walk over the real pages, offered once on the dashboard and kept in the profile menu. OWNER'S RULE: after EVERY change to the member pages, read its STEPS again and update them. tools/stamp_versions.py stops when a step points at something that is gone, but the wording must be checked by reading. Same day: the "Welcome! If you would like Vaishnava birthday greetings" line removed (the guide covers it); profile button no longer cut off on narrow phones; temple program readable in dark mode.
11. BUILT 28 Dec: installing the app (offline.html + offline.js). Two choices (owner): offline use (with the sections of the library the member ticks), or only the web app, which needs the internet; books are not chosen one by one. NOT a menu item: "Install the app" opens it; an app installed without that choice asks once when first opened. Later changes: My profile > Account > Installed on this device. The download size and the space are shown first, and a large download is asked once more. Pages are kept by portal-sw.js, database answers by data.js, books in the "offline-books" store. Book sizes come from the media index.json: run tools/book_sizes.py after any change to the books. A new member page must be added to PAGES in offline.js. Still needs internet: quizzes, the booklet PDF, pictures inside courses. Original idea: Optional: after installing, a person chooses the whole app, or only the parts and books they want, to keep on the phone. When there is internet it is used for updates. books.js already has a place for this (ISKCON_BOOKLOADER), and portal-sw.js already keeps the calendar offline. Show the size of each choice before downloading.
    BUILT 28 Dec: the new look of the member pages (owner approved the pictures of Home and Books) and a side menu for books and songs (owner's idea). See README, "The look and the menus".
    BUILT 28 Dec: the library in sections (owner): canonical books; other translations and compilations of Srila Prabhupada; books by other acharyas; books by ISKCON devotees (hidden until it has a book). Lists in tools/book_sizes.py. The Bhagavatam stays together, nothing added about the translators. Offline use: the member ticks sections. The book saved as "Sri Caitanya-caritamrta summary" was A Second Chance: title corrected (its address keeps the old name so notes and reading places stay). Canonical by the owner's word: also Krsna Book, Teachings of Lord Caitanya, Teachings of Queen Kunti, and the lectures and conversations. Lectures are linked to their verses and listed by date and by book or topic (tools/link_lectures.py). TO ADD LATER: the real Summary of Caitanya-caritamrta, Mukunda-mala-stotra and Narada-bhakti-sutra (their places in the canonical section are ready: folder names mukunda-mala-stotra and narada-bhakti-sutra).
12. Reading assistant: plans BUILT 28 Dec 2026 (owner's choices: one book, several books one after another, morning and evening, a book for each day of the week; missed days move the finish date). Notifications: to be fine-tuned with the owner later. First idea (owner, 27 Dec). A member sets a reading goal for one or several books, daily, weekly or monthly; the site makes a plan and sends notifications at chosen times with selected passages. See also "Reading guide" in iskcon-juja-project/README.md, section 12, item 16. It can use the books on the media site and the existing phone reminders.
13. FIRST VERSION BUILT 28 Dec, for the owner to try and then correct: the big screen (tv.html, tv.js, "BIG SCREEN" in portal.css). It is the same app, enlarged, for a remote, a mouse, a real or an on-screen keyboard. A centre, temple or institution can have its own account (register.html, "This account is for"; kept in user_metadata.account and .centre; the admins see "Registered as a centre, temple or institution" in the answers), or the app is used without signing in (home, calendar, songs, books; progress stays on that screen; needs SQL 63 (63-no-approval-and-no-sign-in), which lets visitors read the published songs, temple program and added books). Opened from the sign-in page or the profile menu; a TV browser is taken there by itself. NOT done: an app in the TV's own app list. First idea: Android TV and big screens (owner, 27 Dec). When the installable app is made, let it also be installed and used on Android TVs and screens, for institutions and group use. It needs a few changes for that (large text, remote-control buttons, a shared-screen way of using it); the normal app stays personal. Decide the details with the owner when its turn comes. Plan the offline work (11) so that it does not get in the way of this.
14. DECIDED by the owner 28 Dec: Nectar of Instruction is read with an ordinary reading plan; no separate course. The files in nectar/ stay off the site.
15. Book names (owner, 27 Dec): Nectar of Devotion is the English name of Bhakti-rasamrta-sindhu, so the library shows "Bhakti-rasamrta-sindhu: The Nectar of Devotion". The short nine-chapter book that was called "Bhakti-rasamrta" now shows its printed title, "Bhakti: The Art of Eternal Love". Addresses are unchanged.

---

## SHELVED (owner, 30 Nov 2026): not in a position to do these now. Do NOT bring them up again until the owner does.
- Reminders set-up (SQL 35, keys, Cloudflare secrets), the new-member walkthrough, the phone install test. The launch to members waits on these.
- Everything built stays in place; nothing needs undoing.

## CURRENT GOAL (owner, 21 Nov 2026): LAUNCH TO MEMBERS
Finish the STRUCTURE first; fill in details slowly afterwards. Nothing unfinished may be visible to members (README rule 9).

### A. Launch checklist (structure)
| # | Item | State |
|---|---|---|
| 1 | Public site + members portal live on iskconjuja.co.ke / portal.iskconjuja.co.ke, full width, bigger header mantra | DONE |
| 2 | Sign-up, name + onboarding questions first, admin approval, member sign-in | DONE (gate tested) |
| 3 | Member pages: dashboard, my courses, course catalogue/learn, calendar, events, profile, devotees | BUILT; owner to walk through once as a brand-new member before inviting people |
| 4 | Admin: overview, people, content, events, courses, cards, fliers, pamphlets, settings | DONE |
| 5 | Calendar (Gaurabda dates, ekadashi + break-fast, per-event repeat) | DONE |
| 6 | Event reminders to members. Owner (21 Nov): do BEFORE launch; each member chooses their own. | BUILT, needs owner set-up: SQL 35, keys in admin Settings, 2 secrets in Cloudflare (see docs/REMINDERS-SETUP.txt). Phone push only (free). SMS/Telegram not built. |
| 7 | WhatsApp group invite link in admin Settings, shown after registration and as a dashboard card | DONE 21 Nov (link already set; change it in admin Settings > Contact & WhatsApp) |
| 8 | Installable phone app (PWA) | Manifest, icons (192/512/maskable) and service worker checked OK. Needs one test on a real phone (owner) |
| 9 | SEO basics (page titles, descriptions, sitemap) | DONE 21 Nov: unique titles + descriptions, canonical, link-preview image (images/share-1200x630.jpg, with Srila Prabhupada's full title), sitemap.xml, robots.txt, noindex on member/admin pages, PlaceOfWorship data on the home page. Owner to-do (5 min): add the site in Google Search Console and submit sitemap.xml |
| 10 | Remove anything dead or "coming soon" visible to members | Scanned 21 Nov: none visible (Articles box on the public home stays hidden until it has content) |

### B. After launch, slowly (details)
- Quotes for the Vaishnava lunar days that have no "said today" quote: use quotes that fit that calendar day (owner, 21 Nov).
- Nectar of Instruction course: COVER DONE (images/nectar-cover.jpg). Course seed BUILT 1 Dec: supabase/38-nectar-course-run-thirty-eighth.sql (10 modules, 31 lessons with verses, translations and Prabhupada purports in full, final quiz; created UNPUBLISHED; owner runs it, checks in course-editor.html, then switches Published on). Old nectar/ page kept as is.
- Songs & Prayers (members only, songbook.html) REBUILT 2 Dec from the owner's Vaishnava song book PDF. RULE (owner, 2 Dec): NEVER write song/prayer/translation text myself; everything exactly as the acaryas gave it; same for all texts and translations. Built: tables songbook + temple_program (SQL 39), admin tabs "Songs & prayers" (Import from file, filter, edit) and "Temple program", page with search (name/author/first line/any line, spelling-forgiving), spelling toggle (diacritics / plain via plain.js), translation after each verse / after whole / hidden, collapsible word-for-word and purport, temple songs section, by-author section, program guide on top. Data file songbook-import.json (192 songs) is sent to the owner in chat, NOT kept in the repo (the site serves repo files publicly; members-only). SQL 40 = DRAFT temple program, hidden, written by me for him to correct. Tilak mantras + demo image (images/tilak-marks.jpg, number 13 removed) added to the Wake-up block of SQL 40 (his text unchanged). PRINT built 2 Dec (songprint.js): pick songs or print one; page sizes A4/A5/A6/Letter/Half-letter; page by page or booklet (folded sheets, exact page order), print instructions, cover page with Srila Prabhupada (rule). TO DO: word-for-word (second PDF songs_of_the_vaishnava_acharyas is a scan with garbled diacritics, NOT safe to copy; ask owner for a clean source), other-language translations later.
- Owner's own flier and pamphlet designs: owner will send "later".
- Business-card front/back already done.

### C. Phone notifications (VAPID web push) - BUILT 21 Nov, before launch (owner)
worker/index.js (Cloudflare cron every 15 min, no dependencies; RFC 8291 test vector verified), worker/push.js, reminders.js (profile), portal-sw.js (push), admin Settings > Phone reminders (key maker + "last ran" line), supabase/35. Members choose: events/programs (evening before, N hours before), fasts (evening before + break-fast time), festivals (eve/morning), own dates (eve/day). Free Cloudflare plan: 35 phone sends per 15 min run, rest go in the next run. Ask before adding SMS or Telegram.

### C2. Member articles on the dashboard (owner, 21 Nov) - BUILT
- Admin > Content > Articles: "members only" + "show on the day named" (e.g. Bhugarbha, Kasisvara). Matched by the Vaishnava calendar name, so every article comes back by itself every year.
- Member dashboard: on the day = "Today" (open); for the next 7 days (show_days) = "This week"; after that = "Archive". Hidden until its first day. Section hidden when empty.
- Every Vedabase reference (Cc., SB, Krishna Book) is a link to vedabase.io (cc/adi/8/68/, sb/10/22/1/, kb/22/).
- Daily calendar push (festival morning 6:30) links to the article (dashboard.html?article=id).
- Admin reminders: push N days before an article posts (admin picks 1-14 days, default 3) + list on the admin overview; every ekadashi morning (8:00) a push listing events until the next ekadashi that still have no article.
- First articles (SQL 36 + 37): Bhugarbha+Kasisvara (23 Nov), Nimbarkacarya and Rasayatra (24 Nov), Katyayani Vrata (25 Nov). Tulasi-Saligrama Vivaha skipped (no authoritative text). Kesava masa article not yet written (owner: one observance at a time).
- Supabase: use a SECRET key (sb_secret_...), not service_role (retired by end of 2026).

### D. Friday theme top-up
Owner asked "?" (did not understand the item). Explain it simply in the next reply and ask whether he wants it.

---




## Calendar housekeeping (19 Nov 2026) - DONE (needs SQL 33 and 34)
- Past one-off events disappear from the site by themselves (they stay in admin, tagged "past").
- "Repeats every year" tick on events: the event moves to its next date automatically; the admin Overview shows a reminder 7 days before. Festivals that follow the moon (e.g. Gaura Purnima) still need their date updated each year (the reminder says so).
- Needs SQL 33 (events-repeat-yearly) run once.
- Doodle watermark now behind member and admin pages; thin maroon lines removed.

- Owner rules added 20 Nov 2026: ask before important changes; plain spellings on public things; events follow the Gaurabda calendar; message board removed. Owner chose per-event repeat (none / Gaurabda date / same ordinary date): BUILT, needs SQL 33. Message board data deletion needs SQL 34 (owner chose delete).

## 20 Nov 2026 - owner requests done
- Break-the-fast times listed with ekadashi (calendar list, digests, phone-calendar file).
- Header/admin use the full screen width; flier and pamphlet previews sit beside their settings with a zoom slider.
- REPLACED 28 Dec 2026 (owner): NO APPROVAL. Whoever registers is a member at once (SQL 63); Admin > People has no approve or reject, only Delete. The line below is history.
- New sign-ins (e.g. Google) must give their name and answer the onboarding questions first (register.html?finish=1) while pending approval.
- Casual flier/pamphlet designs removed (owner will design his own and send them).
- Business card: list of phone numbers, each with its own name (removing a number removes its name); one small picture on the back; quote biggest, then mantra, citation smallest.
- Prabhupada's title is fine print on fliers and pamphlets (photo stays large).

- 4 Dec 2026: Temple guide v2 built: SQL 41 (14 hidden blocks: etiquette, words you will hear, wake-up extra with tilak diagram, mangala-arati step by step with songs, Tulasi arati, Deity dressing, guru-puja, class, prasadam, evening Tulasi puja, Gaura-arati, closing, Sunday feast). Page supports collapsible sections (## / ##+), @song embeds, quotes, bullets. All "why" text is quoted with sources (docs/temple-guide-sources.md). Owner must run 41 after 39, import and 40, check times/steps, then tick Show to members.

## 4 Dec (later): temple guide, round 3
- Songs & Prayers page: side "Jump to" menu (general first, then the day by time; temple songs list); admin Temple program list now ordered the same way (progorder.js).
- Two things at once shown side by side (@both); admin-only "Edit this block" links and "no explanation yet" hint.
- SQL 42 (seven aratis + side-by-side) and SQL 43 (How to use this guide, Prema-dhvani block, owner-dictated Mangala-arati / Tulasi arati / Sringara / Bhagavatam sequences, caranamrta quote). Order: 39 > import songs > 41 > 42 > 43.
- TEXT GAPS (owner to supply): Sri Namamrta reading, meanings of remaining prema-dhvani terms (astottara-sata, ananta-koti, dhama names, Yamuna, Ganga, Bhakti-devi etc.), why we sing before prasadam. SQL 45 added SB 1.2.4 + 1.2.18, paramahamsa/parivrajakacarya/Visnupada/namacarya quotes, Raja-bhoga (Yasomati Nandana), Sayana (Radhe Jaya Jaya = Sri Radhika Stava).

## 5 Dec: Songs & Prayers compact + future app
- Temple program blocks are now collapsed rows (time + title); tap to open; "Open all / Close all"; side menu opens the block.
- AdSense: ads.txt added; ads only via ads-config.js slot numbers (public pages, above footer or bottom of side menu), Auto ads OFF. TODO when owner sends slot numbers: consent banner + privacy note.
- OWNER PLAN: Songs/Prayers/Temple guide to become a true app (online + offline, like Gitabase Reader, more comprehensive). Keep data in Supabase tables (songbook, temple_program) read through one loader so it can later be cached (service worker + IndexedDB / app wrapper). Do not hard-code content in pages.
- Printing: every temple-guide block has Print this block; Print everything shown; browser print (Ctrl+P) opens all sections; print header (Srila Prabhupada) and maha-mantra footer on every page. Songs print via the existing print list.

## 6 Dec: Books library (owner: "add all the books to our site")
- Built: SQL 47 (tables books + book_items, member-read RLS), books.html + books.js reader (library, contents, sections, search, spelling/size/word-for-word/purport options), Books link in member nav, Admin > Books import (one JSON file per book, hidden until ticked) - format in docs/books-import-format.md.
- NOT done: the book TEXTS. They cannot be fetched from this workspace (vedabase/vanisource blocked; copyright of the BBT editions). Owner to supply files or tell which source/licence to use. Then: convert to the import format, import, check. Also later: print from the reader, offline copy for the app, Sri Namamrta.

## 6 Dec: guide rewrite (owner's 11:01 list) - SQL 48
- General label; one opening note; etiquette (obeisances simplified + "follow senior devotees / ask"); Words-and-calls and Sunday blocks removed; Deity-room block removed (in the arati table now); seven-aratis block = purpose of arati (owner's points) + owner's table + conch/offerings/order/lamp moved here + Raja-bhoga and Sayana songs; Tulasi arati split (pranama, arati song, pradaksina mantra; new songbook entry); new Siksastakam block with Prabhupada commentary; pranati + Pancatattva + maha-mantra after each arati song; non-Prabhupada citations removed (text kept). Page fix: two quotes in a row each keep their own source.
- STILL NEEDED: Prabhupada quotes for "Lord takes form of stone/wood", "we are His servants", "process from scriptures, flexible"; source for the unlabelled Siksastakam paragraphs (2, 5, 9); Sri Namamrta reading (book site). Printing talk is next (owner).

## 6 Dec (afternoon): SQL 49
- Raja-bhoga and Sayana arati are their own blocks at their time; Waking-up steps back in the block body; Prema-dhvani = owner's form (songbook entry "Prema-dhvani" with translations; guide block with 3 subtopics: regular form, word for word table, departed acaryas); full text opens (@songopen) wherever it is called (Mangala-arati, Bhagavatam class, Gaura-arati); Tulasi arati (morning + evening): pradaksina mantra, maha-mantra, closing calls (Jaya Tulasi Maharani/Devi, Jaya Vrnda Devi, Jaya Vrnde), pranams again - no Prabhupada pranati/Pancatattva; Siksastakam commentary as given; stone/wood quotes added.
- Note: the owner's prema-dhvani line 9/18 etc. kept verbatim; lines 13-16 are joined in pairs (as numbered in his file).
- SQL 50: Vaisnava pranama separated from the Ten Offenses (English by a senior, Sanskrit by all, short prema-dhvani after).

- 6 Dec (SQL 51): Srimad-Bhagavatam class now shows only "om namo bhagavate vasudevaya" (no Krsna Tattva song). Sringara arati: curtains-open section shows only Brahma-samhita 5.30 and 5.32 (new songbook row copied from "Isvara Parama Krsna" stanzas 3 and 5, a stray hidden character removed), with the note that the Yamuna-devi recording is played during darshan and obeisances.
- 6 Dec (print layout): songprint.js rewritten. Two columns on A4/Letter (automatic, or choose One/Two), columns balanced, compact two-line title block (logo, Srila Prabhupada larger, full name and title), items share pages unless "Start each item on a new page" is ticked, nothing split between columns or pages, letters never below 10 pt, original/translation on separate pages if needed. Blank trailing page fixed. Not yet checked on a real printer.
- 6 Dec (SQL 52, revised): word-for-word for the whole Mangalacarana (18 prayers) and the class block lists them in the owner's order; compiled meanings, owner to review.
- 7 Dec (print + SQL 53): print now shows stanza numbers above each stanza (more width), original in bold and translation in regular type, refrains (lines starting "~ " in a stanza) in spaced italics on the site and in print, "After the song:" labels dropped from prints, a heading stays with its song, a big song inside a program block starts on its own page and is enlarged to fill it. SQL 53: Gaura-arati (from Gitavali) replaced with the owner's text (no diacritics, as given; title unchanged so links work), Prema-dhvani "said while lying down in obeisances".
- 7 Dec (booklet): Mangala-arati booklet (A5, 12 pages, printed 4 pages per A4 sheet) designed with the owner; four layout options sent as spreads. SQL 54: Siksastakam lines joined as in the verses, Narasimha source note moved out of the lyrics (to the song note), Tulasi arati song translation added from kksongs.org and pradaksina mantra removed from its stanza 5. Open: owner's choice of option; "Prem se kaho" before the Pancatattva mantra (not in the songbook text, shown in the booklet only); Nrsimha songs from the owner's attachment (Jaya Nrsimha Sri Nrsimha full 15-stanza version, Nrsimha Kavaca Bija Mantra) still to add to the songbook.

- 9 Dec: songbook shows songs by official name (first line kept as sub-line and still searchable); search already matches any lyric text anywhere in the song. Booklet v8 (24 pages) sent.
- 10 Dec: print window reduced to layout/size/translation/spelling/details; lyric lines never wrap (letters shrink to fit, under 10 pt only as a last resort); letters max 12 pt, extra space goes between stanzas; songs open on their own screen online (songbook.js #sb-view); SQL 55 (Radha Tattva translation) and 56 (join broken lyric lines) to run in Supabase.
- 11 Dec: whole temple program prints as the ready designed booklet PDF (booklets/temple-program-booklet.pdf, plus -no-logo version for other temples; Prabhupada kept); a block with songs (e.g. Mangala-arati) prints only its songs in order, no general information. Booklet sources are in the session workspace only (/tmp/bk build22.py) - rebuild needed if the booklet text changes.

## 12 Dec: Books on a media site (owner plan)
- Book files live on media.iskconjuja.co.ke (separate from the site, so the site's loading is not slowed). Public links, no login check (owner: "if someone gets the link, lucky them"). Only books with permission / public domain.
- Format: media/books/index.json (library list), media/books/<slug>/book.json (title, author, chapter list, version), media/books/<slug>/<n>.json (one file per chapter/section, small). Versioned file names or a version field so caches refresh.
- The site's reader (books.js) loads the index and then one chapter at a time; Supabase keeps only small things (members' bookmarks, notes, last position).
- Offline app (owner, later): same files, so the app downloads index + chosen books into IndexedDB; the reader uses one loader function (online fetch or local copy). CORS on the media host must allow the site and the future app. Keep ids stable; add a manifest with file sizes/hash so the app can update only what changed.
- Next: owner creates the storage + media address in Cloudflare (steps to be written), then I change books.js to load from it and convert the first book.

- 13 Dec: Books converted from the Vedabase library (38 books, 1,234 files, 216 MB) and published at media.iskconjuja.co.ke/books/index.json. Next: check portal Books page on live site, then WORKPLAN items on book texts. Obsolete: Admin > Books importer.

- 16 Dec: Books reader: verse view with Back to chapter, fold arrows, Make a picture (verse + purport paragraphs, or group of verses), copy/PDF, notes (side panel / phone sheet / My notes tab). OWNER TO RUN: supabase/57-book-notes-run-fifty-seventh.sql (notes stay on the device until then). Owner also re-running the book conversion (v8) for the new verse lines, then re-uploading books via GitHub Desktop.
- 18 Dec: Sri Namamrta (owner's text file) added as a book on its own shelf 'Compilations' (library groups books by 'category'; tools/convert_namamrta.py, run after the full conversion). Owner to run it + upload. Source typos left as given (e.g. 'Caltanya', 'qualitles').
