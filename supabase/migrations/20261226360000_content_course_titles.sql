-- Course titles are in sentence case, as every lesson's title is.

create temporary table reworded (kind text, id text, path text[], was text, now text) on commit drop;
insert into reworded values
  ('course', 'first-exercises-for-both-hands', '{title,en}', $t$First Exercises for Both Hands$t$, $t$First exercises for both hands$t$),
  ('course', 'how-to-practise', '{title,en}', $t$How to Practise$t$, $t$How to practise$t$),
  ('course', 'improvising-with-chords', '{title,en}', $t$Improvising with Chords$t$, $t$Improvising with chords$t$),
  ('course', 'intermediate-piano-playing', '{title,en}', $t$Intermediate Piano Playing$t$, $t$Intermediate piano playing$t$),
  ('course', 'intro-to-music-reading', '{title,en}', $t$Intro to Music Reading$t$, $t$Intro to music reading$t$),
  ('course', 'introduction-to-the-piano', '{title,en}', $t$Introduction to the Piano$t$, $t$Introduction to the piano$t$),
  ('course', 'major-arpeggios', '{title,en}', $t$Major Arpeggios$t$, $t$Major arpeggios$t$),
  ('course', 'major-scales', '{title,en}', $t$Major Scales$t$, $t$Major scales$t$),
  ('course', 'mastering-chords', '{title,en}', $t$Mastering Chords$t$, $t$Mastering chords$t$),
  ('course', 'minor-arpeggios', '{title,en}', $t$Minor Arpeggios$t$, $t$Minor arpeggios$t$),
  ('course', 'minor-scales', '{title,en}', $t$Minor Scales$t$, $t$Minor scales$t$),
  ('course', 'music-reading-training', '{title,en}', $t$Music Reading Training$t$, $t$Music reading training$t$),
  ('course', 'my-practice-plan', '{title,en}', $t$Sixteen-Week Practice Plan$t$, $t$Sixteen-week practice plan$t$),
  ('course', 'playing-with-both-hands', '{title,en}', $t$Playing with Both Hands$t$, $t$Playing with both hands$t$),
  ('course', 'rhythm-basics', '{title,en}', $t$Rhythm Basics$t$, $t$Rhythm basics$t$),
  ('course', 'the-sustain-pedal', '{title,en}', $t$The Sustain Pedal$t$, $t$The sustain pedal$t$);

create temporary table resourced (kind text, id text, was text, now text) on commit drop;
insert into resourced values
  ('course', 'first-exercises-for-both-hands', $t$title: "First Exercises for Both Hands"$t$, $t$title: "First exercises for both hands"$t$),
  ('course', 'how-to-practise', $t$title: "How to Practise"$t$, $t$title: "How to practise"$t$),
  ('course', 'improvising-with-chords', $t$title: "Improvising with Chords"$t$, $t$title: "Improvising with chords"$t$),
  ('course', 'intermediate-piano-playing', $t$title: "Intermediate Piano Playing"$t$, $t$title: "Intermediate piano playing"$t$),
  ('course', 'intro-to-music-reading', $t$title: "Intro to Music Reading"$t$, $t$title: "Intro to music reading"$t$),
  ('course', 'introduction-to-the-piano', $t$title: "Introduction to the Piano"$t$, $t$title: "Introduction to the piano"$t$),
  ('course', 'major-arpeggios', $t$title: "Major Arpeggios"$t$, $t$title: "Major arpeggios"$t$),
  ('course', 'major-scales', $t$title: "Major Scales"$t$, $t$title: "Major scales"$t$),
  ('course', 'mastering-chords', $t$title: "Mastering Chords"$t$, $t$title: "Mastering chords"$t$),
  ('course', 'minor-arpeggios', $t$title: "Minor Arpeggios"$t$, $t$title: "Minor arpeggios"$t$),
  ('course', 'minor-scales', $t$title: "Minor Scales"$t$, $t$title: "Minor scales"$t$),
  ('course', 'music-reading-training', $t$title: "Music Reading Training"$t$, $t$title: "Music reading training"$t$),
  ('course', 'my-practice-plan', $t$title: "Sixteen-Week Practice Plan"$t$, $t$title: "Sixteen-week practice plan"$t$),
  ('course', 'playing-with-both-hands', $t$title: "Playing with Both Hands"$t$, $t$title: "Playing with both hands"$t$),
  ('course', 'rhythm-basics', $t$title: "Rhythm Basics"$t$, $t$title: "Rhythm basics"$t$),
  ('course', 'the-sustain-pedal', $t$title: "The Sustain Pedal"$t$, $t$title: "The sustain pedal"$t$);

create temporary table retold (kind text, id text, gone text[], entries jsonb) on commit drop;
insert into retold values
  ('course', 'first-exercises-for-both-hands', array['d458db44c5869e23'], $t${"0c70902440d84783":{"context":"title","src":"First exercises for both hands","state":"translated","tgt":"Первые упражнения для двух рук"}}$t$::jsonb),
  ('course', 'how-to-practise', array['a76a72b1fc07e238'], $t${"2b621091ac3cfe18":{"context":"title","src":"How to practise","state":"translated","tgt":"Как заниматься"}}$t$::jsonb),
  ('course', 'improvising-with-chords', array['4744ecd94ac8ba2c'], $t${"34a029f95d6d7d0c":{"context":"title","src":"Improvising with chords","state":"translated","tgt":"Импровизация на аккордах"}}$t$::jsonb),
  ('course', 'intermediate-piano-playing', array['b2e3909127ea3de2'], $t${"ddf464516ad6d0e2":{"context":"title","src":"Intermediate piano playing","state":"translated","tgt":"Игра на фортепиано: средний уровень"}}$t$::jsonb),
  ('course', 'intro-to-music-reading', array['5d41c60f3341a794'], $t${"2da9cdcf6a324594":{"context":"title","src":"Intro to music reading","state":"translated","tgt":"Введение в чтение нот"}}$t$::jsonb),
  ('course', 'introduction-to-the-piano', array['1e58460a73e8ff27'], $t${"c4154aaae77a4287":{"context":"title","src":"Introduction to the piano","state":"translated","tgt":"Знакомство с фортепиано"}}$t$::jsonb),
  ('course', 'major-arpeggios', array['c25f6ca707002d6e'], $t${"a12d59078c7adece":{"context":"title","src":"Major arpeggios","state":"translated","tgt":"Мажорные арпеджио"}}$t$::jsonb),
  ('course', 'major-scales', array['e2363bffd2562fcc'], $t${"6fe21ddfa58f6aac":{"context":"title","src":"Major scales","state":"translated","tgt":"Мажорные гаммы"}}$t$::jsonb),
  ('course', 'mastering-chords', array['122a04969f789d49'], $t${"c99c217659652329":{"context":"title","src":"Mastering chords","state":"translated","tgt":"Аккорды в совершенстве"}}$t$::jsonb),
  ('course', 'minor-arpeggios', array['eecfc23b3a81a65a'], $t${"61f3159bc095c2ba":{"context":"title","src":"Minor arpeggios","state":"translated","tgt":"Минорные арпеджио"}}$t$::jsonb),
  ('course', 'minor-scales', array['24c1653bed7b6980'], $t${"3766281b00202c60":{"context":"title","src":"Minor scales","state":"translated","tgt":"Минорные гаммы"}}$t$::jsonb),
  ('course', 'music-reading-training', array['70d7ba24e0861d3f'], $t${"c1d54924b46520ff":{"context":"title","src":"Music reading training","state":"translated","tgt":"Тренировка чтения нот"}}$t$::jsonb),
  ('course', 'my-practice-plan', array['2216efecdc37029f'], $t${"014d394c1e9925ff":{"context":"title","src":"Sixteen-week practice plan","state":"translated","tgt":"План занятий на 16 недель"}}$t$::jsonb),
  ('course', 'playing-with-both-hands', array['1ef6290a5f86a91b'], $t${"118cee4a30a3bb1b":{"context":"title","src":"Playing with both hands","state":"translated","tgt":"Игра двумя руками"}}$t$::jsonb),
  ('course', 'rhythm-basics', array['a44fafe2841ea747'], $t${"750e81c2ca322167":{"context":"title","src":"Rhythm basics","state":"translated","tgt":"Основы ритма"}}$t$::jsonb),
  ('course', 'the-sustain-pedal', array['b66744636de2a332'], $t${"9eff20e3f94a15b2":{"context":"title","src":"The sustain pedal","state":"translated","tgt":"Правая педаль"}}$t$::jsonb);

do $$
declare
  edit record;
begin
  if exists (select from reworded left join public.content_items as item using (kind, id)
      where item.body #>> reworded.path is distinct from reworded.was) then
    raise exception 'a text changed since it was read';
  end if;
  if exists (select from resourced left join public.content_sources as source using (kind, id)
      where source.source_md is null or position(E'\n' || resourced.was || E'\n' in E'\n' || source.source_md || E'\n') = 0) then
    raise exception 'a source changed since it was read';
  end if;
  insert into private.content_rollback (batch, kind, id, existed, item)
  select 'course-titles', item.kind, item.id, true, to_jsonb(item)
  from public.content_items as item where exists (select from reworded where reworded.kind = item.kind and reworded.id = item.id)
  on conflict (batch, kind, id) do nothing;
  for edit in select * from reworded loop
    update public.content_items set body = jsonb_set(body, edit.path, to_jsonb(edit.now), false)
    where kind = edit.kind and id = edit.id;
  end loop;
  for edit in select * from resourced loop
    update public.content_sources
    set source_md = trim(both E'\x01' from replace(E'\x01\n' || source_md || E'\n\x01', E'\n' || edit.was || E'\n', E'\n' || edit.now || E'\n'))
    where kind = edit.kind and id = edit.id;
    update public.content_sources set source_md = substr(source_md, 2, length(source_md) - 2)
    where kind = edit.kind and id = edit.id;
  end loop;
end
$$;

update public.content_items as item set version = left(md5(item.body::text), 16)
where exists (select from reworded where reworded.kind = item.kind and reworded.id = item.id);

update public.content_sources as source set rev = source.rev + 1
where exists (select from resourced where resourced.kind = source.kind and resourced.id = source.id);

update public.content_catalogs as catalog set entries = (catalog.entries - retold.gone) || retold.entries
from retold where catalog.kind = retold.kind and catalog.id = retold.id and catalog.lang = 'ru';

update public.content_catalogs as catalog set source_rev = source.rev
from public.content_sources as source
where source.kind = catalog.kind and source.id = catalog.id and catalog.source_rev = source.rev - 1
  and exists (select from resourced where resourced.kind = source.kind and resourced.id = source.id);

insert into public.content_memory (lang, src_hash, src, tgt) values
  ('ru', 'cbe7a9824b336bd5', $t$First exercises for both hands$t$, $t$Первые упражнения для двух рук$t$),
  ('ru', 'd134420326a33f96', $t$How to practise$t$, $t$Как заниматься$t$),
  ('ru', '67b4c6afe984c91e', $t$Improvising with chords$t$, $t$Импровизация на аккордах$t$),
  ('ru', 'fe453ff7b14a6d1c', $t$Intermediate piano playing$t$, $t$Игра на фортепиано: средний уровень$t$),
  ('ru', '803209993ad84802', $t$Intro to music reading$t$, $t$Введение в чтение нот$t$),
  ('ru', 'e9c54e688bda05a9', $t$Introduction to the piano$t$, $t$Знакомство с фортепиано$t$),
  ('ru', '15b2c801b6590c64', $t$Major arpeggios$t$, $t$Мажорные арпеджио$t$),
  ('ru', '360211552a30254e', $t$Major scales$t$, $t$Мажорные гаммы$t$),
  ('ru', '42a4cdec47c92623', $t$Mastering chords$t$, $t$Аккорды в совершенстве$t$),
  ('ru', 'b17656fd2c2c2738', $t$Minor arpeggios$t$, $t$Минорные арпеджио$t$),
  ('ru', '590a1de96cafdd9a', $t$Minor scales$t$, $t$Минорные гаммы$t$),
  ('ru', '0fb97156a80bf6cd', $t$Music reading training$t$, $t$Тренировка чтения нот$t$),
  ('ru', 'fd3450a239cb25e9', $t$Sixteen-week practice plan$t$, $t$План занятий на 16 недель$t$),
  ('ru', 'cc1ad138ba61361d', $t$Playing with both hands$t$, $t$Игра двумя руками$t$),
  ('ru', 'cbfa96e00218f661', $t$Rhythm basics$t$, $t$Основы ритма$t$),
  ('ru', '9182fba111f17c4c', $t$The sustain pedal$t$, $t$Правая педаль$t$)
on conflict (lang, src_hash) do nothing;
