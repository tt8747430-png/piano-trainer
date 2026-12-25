-- Lesson words that opened the wrong glossary entry: “feet flat” and “played flat” opened the musical flat, and the
-- Russian «лига» (a tie there) and «строка» (a line of a song) opened Slur and System.
-- Each lesson's row, Markdown source and Russian catalog change together. Glossary source: piano-data/content/glossary.json.

update public.content_items
set body = replace(body::text, 'Feet flat, forearms level with the keys.', 'Feet on the floor, forearms level with the keys.')::jsonb
where kind = 'lesson' and id = 'introduction-to-the-piano/first-steps';

update public.content_items set version = left(md5(body::text), 16) where kind = 'lesson' and id = 'introduction-to-the-piano/first-steps';

update public.content_sources
set source_md = replace(source_md, 'Feet flat, forearms level with the keys.', 'Feet on the floor, forearms level with the keys.'), rev = rev + 1
where kind = 'lesson' and id = 'introduction-to-the-piano/first-steps';

update public.content_catalogs
set entries = (entries - '4da43e79eb9c502a') || jsonb_build_object('1b361b3861da7b4f', entries->'4da43e79eb9c502a' || jsonb_build_object('src', 'Feet on the floor, forearms level with the keys.', 'tgt', 'Стопы стоят на полу, предплечья на уровне клавиш.')),
    source_rev = source_rev + 1
where kind = 'lesson' and id = 'introduction-to-the-piano/first-steps' and lang = 'ru' and entries ? '4da43e79eb9c502a';

update public.content_items
set body = replace(replace(body::text, 'Three chords with a good rhythm beat ten chords played flat. The left hand holds the root. The right hand plays the chord on each beat.', 'Three chords with a good rhythm beat ten chords without one. The left hand holds the root. The right hand plays the chord on each beat.'), 'Три аккорда с хорошим ритмом лучше десяти, сыгранных ровно и плоско. Левая рука держит бас. Правая играет аккорд на каждую долю.', 'Три аккорда с хорошим ритмом лучше десяти, сыгранных без ритма. Левая рука держит бас. Правая играет аккорд на каждую долю.')::jsonb
where kind = 'lesson' and id = 'my-practice-plan/rhythm-first';

update public.content_items set version = left(md5(body::text), 16) where kind = 'lesson' and id = 'my-practice-plan/rhythm-first';

update public.content_sources
set source_md = replace(source_md, 'Three chords with a good rhythm beat ten chords played flat. The left hand holds the root. The right hand plays the chord on each beat.', 'Three chords with a good rhythm beat ten chords without one. The left hand holds the root. The right hand plays the chord on each beat.'), rev = rev + 1
where kind = 'lesson' and id = 'my-practice-plan/rhythm-first';

update public.content_catalogs
set entries = (entries - '3c1286073bb6f9d4') || jsonb_build_object('c52b5fc9495877a6', entries->'3c1286073bb6f9d4' || jsonb_build_object('src', 'Three chords with a good rhythm beat ten chords without one. The left hand holds the root. The right hand plays the chord on each beat.', 'tgt', 'Три аккорда с хорошим ритмом лучше десяти, сыгранных без ритма. Левая рука держит бас. Правая играет аккорд на каждую долю.')),
    source_rev = source_rev + 1
where kind = 'lesson' and id = 'my-practice-plan/rhythm-first' and lang = 'ru' and entries ? '3c1286073bb6f9d4';

insert into public.content_memory (lang, src_hash, src, tgt)
values
  ('ru', '460e5dc11d27433e', 'Feet on the floor, forearms level with the keys.', 'Стопы стоят на полу, предплечья на уровне клавиш.'),
  ('ru', 'd51c30c436213ee5', 'Three chords with a good rhythm beat ten chords without one. The left hand holds the root. The right hand plays the chord on each beat.', 'Три аккорда с хорошим ритмом лучше десяти, сыгранных без ритма. Левая рука держит бас. Правая играет аккорд на каждую долю.')
on conflict (lang, src_hash) do nothing;

update public.content_items
set body = jsonb_set(body, '{sections}', (
  select jsonb_agg(case when term->>'id' in ('slur', 'system') then term || '{"everydayWordIn": ["ru"]}'::jsonb else term end order by place)
  from jsonb_array_elements(body->'sections') with ordinality as terms(term, place)
))
where kind = 'document' and id = 'glossary';

update public.content_items set version = left(md5(body::text), 16) where kind = 'document' and id = 'glossary';
