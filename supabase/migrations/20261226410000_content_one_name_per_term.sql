-- One Russian name for the shell and for a drill’s test, a tempo’s preposition, and three apostrophes.

create temporary table reworded (kind text, id text, path text[], was text, now text) on commit drop;
insert into reworded
select kind, id, path::text[], was, now from (values
  ($t$document$t$, $t$glossary$t$, $t${sections,57,text,en}$t$, $t$A written silence, with lengths like the notes'.$t$, $t$A written silence, with lengths like the notes’.$t$),
  ($t$document$t$, $t$glossary$t$, $t${sections,64,heading,ru}$t$, $t$Каркасное расположение$t$, $t$Шелл$t$),
  ($t$exercise$t$, $t$five-finger$t$, $t${focus,en}$t$, $t$A key's first five notes, up and down$t$, $t$A key’s first five notes, up and down$t$),
  ($t$lesson$t$, $t$how-to-practise/speed-plan$t$, $t${sections,0,blocks,0,text,ru}$t$, $t$Вверх и вниз от до на темпе 60. Четыре чистых проигрыша, прежде чем ускоряться.$t$, $t$Вверх и вниз от до в темпе 60. Четыре чистых проигрыша, прежде чем ускоряться.$t$),
  ($t$lesson$t$, $t$how-to-practise/speed-plan$t$, $t${sections,1,blocks,0,text,ru}$t$, $t$Пальцы 1 3 4 5 4 3, от каждой ступени гаммы, на темпе 56. Все звуки одинаково громко.$t$, $t$Пальцы 1 3 4 5 4 3, от каждой ступени гаммы, в темпе 56. Все звуки одинаково громко.$t$),
  ($t$lesson$t$, $t$my-practice-plan/by-ear$t$, $t${sections,5,blocks,1,title,ru}$t$, $t$Обороты на слух: викторина$t$, $t$Последовательности на слух: тест$t$),
  ($t$lesson$t$, $t$my-practice-plan/by-ear$t$, $t${sections,5,blocks,2,title,ru}$t$, $t$Интервалы на слух: викторина$t$, $t$Интервалы на слух: тест$t$),
  ($t$lesson$t$, $t$my-practice-plan/chord-shapes$t$, $t${sections,5,blocks,4,title,ru}$t$, $t$Назовите аккорд: викторина$t$, $t$Назовите аккорд: тест$t$),
  ($t$lesson$t$, $t$my-practice-plan/chords-by-number$t$, $t${sections,4,blocks,3,title,ru}$t$, $t$Обороты на слух: викторина$t$, $t$Последовательности на слух: тест$t$),
  ($t$lesson$t$, $t$my-practice-plan/diminished-chords$t$, $t${sections,7,blocks,3,title,ru}$t$, $t$Назовите аккорд: викторина$t$, $t$Назовите аккорд: тест$t$),
  ($t$progression$t$, $t$aeolian-cadence$t$, $t${character,en}$t$, $t$Rock's minor ending, rising through VI and VII with no dominant$t$, $t$Rock’s minor ending, rising through VI and VII with no dominant$t$)
) as text_row (kind, id, path, was, now);

create temporary table retold (kind text, id text, entry text, was text, now text) on commit drop;
insert into retold values
  ($t$lesson$t$, $t$how-to-practise/speed-plan$t$, $t$63dd66f6d7c001c7$t$, $t$Вверх и вниз от до на темпе 60. Четыре чистых проигрыша, прежде чем ускоряться.$t$, $t$Вверх и вниз от до в темпе 60. Четыре чистых проигрыша, прежде чем ускоряться.$t$),
  ($t$lesson$t$, $t$how-to-practise/speed-plan$t$, $t$9d82a34be5d31874$t$, $t$Пальцы 1 3 4 5 4 3, от каждой ступени гаммы, на темпе 56. Все звуки одинаково громко.$t$, $t$Пальцы 1 3 4 5 4 3, от каждой ступени гаммы, в темпе 56. Все звуки одинаково громко.$t$),
  ($t$lesson$t$, $t$my-practice-plan/by-ear$t$, $t$7095e9dbd03f0490$t$, $t$Обороты на слух: викторина$t$, $t$Последовательности на слух: тест$t$),
  ($t$lesson$t$, $t$my-practice-plan/by-ear$t$, $t$fa74f7b38969b55e$t$, $t$Интервалы на слух: викторина$t$, $t$Интервалы на слух: тест$t$),
  ($t$lesson$t$, $t$my-practice-plan/chords-by-number$t$, $t$7095e9dbd03f0490$t$, $t$Обороты на слух: викторина$t$, $t$Последовательности на слух: тест$t$),
  ($t$lesson$t$, $t$my-practice-plan/chord-shapes$t$, $t$326eebc2fac90153$t$, $t$Назовите аккорд: викторина$t$, $t$Назовите аккорд: тест$t$),
  ($t$lesson$t$, $t$my-practice-plan/diminished-chords$t$, $t$326eebc2fac90153$t$, $t$Назовите аккорд: викторина$t$, $t$Назовите аккорд: тест$t$);

create temporary table remembered (src_hash text, was text, now text) on commit drop;
insert into remembered values
  ($t$c955fda17c9192ba$t$, $t$Вверх и вниз от до на темпе 60. Четыре чистых проигрыша, прежде чем ускоряться.$t$, $t$Вверх и вниз от до в темпе 60. Четыре чистых проигрыша, прежде чем ускоряться.$t$),
  ($t$3bcdfe064b5fdedf$t$, $t$Пальцы 1 3 4 5 4 3, от каждой ступени гаммы, на темпе 56. Все звуки одинаково громко.$t$, $t$Пальцы 1 3 4 5 4 3, от каждой ступени гаммы, в темпе 56. Все звуки одинаково громко.$t$),
  ($t$f7b0b279e7041848$t$, $t$Обороты на слух: викторина$t$, $t$Последовательности на слух: тест$t$),
  ($t$5df626a92825a5f6$t$, $t$Интервалы на слух: викторина$t$, $t$Интервалы на слух: тест$t$),
  ($t$abdd3cf85c27e2bb$t$, $t$Назовите аккорд: викторина$t$, $t$Назовите аккорд: тест$t$);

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
