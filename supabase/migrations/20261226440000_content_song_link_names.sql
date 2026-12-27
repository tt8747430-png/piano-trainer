-- A lesson’s link names its song as the song itself does in Russian.

create temporary table reworded (kind text, id text, path text[], was text, now text) on commit drop;
insert into reworded
select kind, id, path::text[], was, now from (values
  ($t$lesson$t$, $t$called-to-play/playing-by-chords$t$, $t${sections,0,blocks,2,title,ru}$t$, $t$How Great Thou Art в плеере$t$, $t$«Великий Бог» в плеере$t$),
  ($t$lesson$t$, $t$called-to-play/songs-by-plan$t$, $t${sections,3,blocks,2,title,ru}$t$, $t$How Great Thou Art$t$, $t$Великий Бог$t$),
  ($t$lesson$t$, $t$called-to-play/songs-by-plan$t$, $t${sections,3,blocks,4,title,ru}$t$, $t$What a Friend We Have in Jesus$t$, $t$Что за Друга мы имеем$t$),
  ($t$lesson$t$, $t$gorshkov/chord-pulse$t$, $t${sections,6,blocks,0,text,ru}$t$, $t$Когда мелодия тянет долгую ноту на V перед I, в этот такт помещается весь оборот 2-5. В «What a Friend» Горшков пишет II и V над соль, затем I на до.$t$, $t$Когда мелодия тянет долгую ноту на V перед I, в этот такт помещается весь оборот 2-5. В «Что за Друга мы имеем» Горшков пишет II и V над соль, затем I на до.$t$),
  ($t$lesson$t$, $t$gorshkov/chord-pulse$t$, $t${sections,8,blocks,2,title,ru}$t$, $t$«What a Friend» в плеере$t$, $t$«Что за Друга мы имеем» в плеере$t$),
  ($t$lesson$t$, $t$intermediate-piano-playing/dotted-quarter$t$, $t${sections,4,blocks,2,title,ru}$t$, $t$«Гринсливз» в плеере$t$, $t$«Зелёные рукава» в плеере$t$),
  ($t$lesson$t$, $t$introduction-to-the-piano/right-hand-songs$t$, $t${sections,3,blocks,2,title,ru}$t$, $t$«При лунном свете» в плеере$t$, $t$«При свете луны» в плеере$t$),
  ($t$lesson$t$, $t$introduction-to-the-piano/right-hand-songs$t$, $t${sections,3,heading,ru}$t$, $t$«При лунном свете»$t$, $t$«При свете луны»$t$),
  ($t$lesson$t$, $t$two-weeks-f-major/two-weeks-day-10$t$, $t${sections,3,blocks,2,title,ru}$t$, $t$Что за Друг у нас Иисус$t$, $t$Что за Друга мы имеем$t$),
  ($t$lesson$t$, $t$two-weeks-f-major/two-weeks-day-4$t$, $t${sections,3,blocks,0,text,ru}$t$, $t$«Что за Друг у нас Иисус» в видах Бобровой 1, 2 и 3, по строке каждый.$t$, $t$«Что за Друга мы имеем» в видах Бобровой 1, 2 и 3, по строке каждый.$t$),
  ($t$lesson$t$, $t$two-weeks-f-major/two-weeks-day-4$t$, $t${sections,3,blocks,3,title,ru}$t$, $t$Что за Друг у нас Иисус$t$, $t$Что за Друга мы имеем$t$),
  ($t$lesson$t$, $t$two-weeks-f-major/two-weeks-plan$t$, $t${sections,3,blocks,0,text,ru}$t$, $t$«Voi cânta» — главная песня. «Что за Друг» — для фактур, «Ромашковые поля» — для нонаккордов и босса-новы, «Белоснежные одежды» — для фигурации Бобровой.$t$, $t$«Voi cânta» — главная песня. «Что за Друга мы имеем» — для фактур, «Ромашковые поля» — для нонаккордов и босса-новы, «Белоснежные одежды» — для фигурации Бобровой.$t$),
  ($t$lesson$t$, $t$two-weeks-f-major/two-weeks-plan$t$, $t${sections,3,blocks,2,title,ru}$t$, $t$Что за Друг у нас Иисус$t$, $t$Что за Друга мы имеем$t$),
  ($t$piece$t$, $t$frere-jacques$t$, $t${titleRu}$t$, $t$Братец Якоб$t$, $t$Братец Яков$t$)
) as text_row (kind, id, path, was, now);

create temporary table retold (kind text, id text, entry text, was text, now text) on commit drop;
insert into retold values
  ($t$lesson$t$, $t$called-to-play/songs-by-plan$t$, $t$68d275b546e8c488$t$, $t$What a Friend We Have in Jesus$t$, $t$Что за Друга мы имеем$t$),
  ($t$lesson$t$, $t$called-to-play/songs-by-plan$t$, $t$8b6eeb0794831152$t$, $t$How Great Thou Art$t$, $t$Великий Бог$t$),
  ($t$lesson$t$, $t$intermediate-piano-playing/dotted-quarter$t$, $t$99df0352bc4922ab$t$, $t$«Гринсливз» в плеере$t$, $t$«Зелёные рукава» в плеере$t$),
  ($t$lesson$t$, $t$introduction-to-the-piano/right-hand-songs$t$, $t$db5b04d0fd5328f5$t$, $t$«При лунном свете»$t$, $t$«При свете луны»$t$),
  ($t$lesson$t$, $t$introduction-to-the-piano/right-hand-songs$t$, $t$fc3ff00d962f0cf2$t$, $t$«При лунном свете» в плеере$t$, $t$«При свете луны» в плеере$t$),
  ($t$lesson$t$, $t$called-to-play/playing-by-chords$t$, $t$d35694eab52170b3$t$, $t$How Great Thou Art в плеере$t$, $t$«Великий Бог» в плеере$t$),
  ($t$lesson$t$, $t$two-weeks-f-major/two-weeks-day-4$t$, $t$68d275b546e8c488$t$, $t$Что за Друг у нас Иисус$t$, $t$Что за Друга мы имеем$t$),
  ($t$lesson$t$, $t$two-weeks-f-major/two-weeks-day-4$t$, $t$fb4a7f6916faf2e6$t$, $t$«Что за Друг у нас Иисус» в видах Бобровой 1, 2 и 3, по строке каждый.$t$, $t$«Что за Друга мы имеем» в видах Бобровой 1, 2 и 3, по строке каждый.$t$),
  ($t$lesson$t$, $t$two-weeks-f-major/two-weeks-plan$t$, $t$68d275b546e8c488$t$, $t$Что за Друг у нас Иисус$t$, $t$Что за Друга мы имеем$t$),
  ($t$lesson$t$, $t$two-weeks-f-major/two-weeks-plan$t$, $t$c4556298a6a3667f$t$, $t$«Voi cânta» — главная песня. «Что за Друг» — для фактур, «Ромашковые поля» — для нонаккордов и босса-новы, «Белоснежные одежды» — для фигурации Бобровой.$t$, $t$«Voi cânta» — главная песня. «Что за Друга мы имеем» — для фактур, «Ромашковые поля» — для нонаккордов и босса-новы, «Белоснежные одежды» — для фигурации Бобровой.$t$),
  ($t$lesson$t$, $t$gorshkov/chord-pulse$t$, $t$2a525f3f64eaa3ba$t$, $t$Когда мелодия тянет долгую ноту на V перед I, в этот такт помещается весь оборот 2-5. В «What a Friend» Горшков пишет II и V над соль, затем I на до.$t$, $t$Когда мелодия тянет долгую ноту на V перед I, в этот такт помещается весь оборот 2-5. В «Что за Друга мы имеем» Горшков пишет II и V над соль, затем I на до.$t$),
  ($t$lesson$t$, $t$gorshkov/chord-pulse$t$, $t$46c6f842953a5c0d$t$, $t$«What a Friend» в плеере$t$, $t$«Что за Друга мы имеем» в плеере$t$),
  ($t$lesson$t$, $t$two-weeks-f-major/two-weeks-day-10$t$, $t$68d275b546e8c488$t$, $t$Что за Друг у нас Иисус$t$, $t$Что за Друга мы имеем$t$);

create temporary table remembered (src_hash text, was text, now text) on commit drop;
insert into remembered values
  ($t$89caa9609cdfaccb$t$, $t$How Great Thou Art в плеере$t$, $t$«Великий Бог» в плеере$t$),
  ($t$4e1a51cdc1a4f11a$t$, $t$How Great Thou Art$t$, $t$Великий Бог$t$),
  ($t$96463dbb90883120$t$, $t$Что за Друг у нас Иисус$t$, $t$Что за Друга мы имеем$t$),
  ($t$90fb62bc8dd6ca23$t$, $t$Когда мелодия тянет долгую ноту на V перед I, в этот такт помещается весь оборот 2-5. В «What a Friend» Горшков пишет II и V над соль, затем I на до.$t$, $t$Когда мелодия тянет долгую ноту на V перед I, в этот такт помещается весь оборот 2-5. В «Что за Друга мы имеем» Горшков пишет II и V над соль, затем I на до.$t$),
  ($t$e3c588f42c8ef805$t$, $t$«What a Friend» в плеере$t$, $t$«Что за Друга мы имеем» в плеере$t$),
  ($t$ec4547c885114023$t$, $t$«Гринсливз» в плеере$t$, $t$«Зелёные рукава» в плеере$t$),
  ($t$0d1dfb224ecdaae7$t$, $t$«При лунном свете»$t$, $t$«При свете луны»$t$),
  ($t$cf3bf20354d9e80a$t$, $t$«При лунном свете» в плеере$t$, $t$«При свете луны» в плеере$t$),
  ($t$d3b9dbcc48e6244d$t$, $t$«Что за Друг у нас Иисус» в видах Бобровой 1, 2 и 3, по строке каждый.$t$, $t$«Что за Друга мы имеем» в видах Бобровой 1, 2 и 3, по строке каждый.$t$),
  ($t$98937ba17dc05af4$t$, $t$«Voi cânta» — главная песня. «Что за Друг» — для фактур, «Ромашковые поля» — для нонаккордов и босса-новы, «Белоснежные одежды» — для фигурации Бобровой.$t$, $t$«Voi cânta» — главная песня. «Что за Друга мы имеем» — для фактур, «Ромашковые поля» — для нонаккордов и босса-новы, «Белоснежные одежды» — для фигурации Бобровой.$t$);

do $$
declare
  edit record;
begin
  if exists (select from reworded left join public.content_items as item using (kind, id)
      where item.body #>> reworded.path is distinct from reworded.was)
    or exists (select from retold left join public.content_catalogs as catalog
      on catalog.kind = retold.kind and catalog.id = retold.id and catalog.lang = 'ru'
      where catalog.entries -> retold.entry ->> 'tgt' is distinct from retold.was) then
    raise exception 'a text changed since it was read';
  end if;
  for edit in select * from reworded loop
    update public.content_items set body = jsonb_set(body, edit.path, to_jsonb(edit.now), false)
    where kind = edit.kind and id = edit.id;
  end loop;
  for edit in select * from retold loop
    update public.content_catalogs set entries = jsonb_set(entries, array[edit.entry, 'tgt'], to_jsonb(edit.now), false)
    where kind = edit.kind and id = edit.id and lang = 'ru';
  end loop;
end
$$;

update public.content_items as item set version = left(md5(item.body::text), 16)
where exists (select from reworded where reworded.kind = item.kind and reworded.id = item.id);

update public.content_memory as memory set tgt = remembered.now
from remembered where memory.lang = 'ru' and memory.src_hash = remembered.src_hash and memory.tgt = remembered.was;
