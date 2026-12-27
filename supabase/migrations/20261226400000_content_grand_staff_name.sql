-- The grand staff has one Russian name, the glossary’s.

create temporary table reworded (path text[], was text, now text) on commit drop;
insert into reworded values
  ('{sections,4,blocks,0,lead,ru}', $t$Большой нотный стан$t$, $t$Фортепианная система$t$),
  ('{sections,4,blocks,0,text,ru}', $t$— это скрипичный стан над басовым, соединённые скобкой. До первой октавы стоит между ними на короткой добавочной линейке и пишется в любом из станов.$t$, $t$— скрипичный и басовый станы, один над другим, соединённые скобкой. До первой октавы стоит между ними на короткой добавочной линейке, и записать её можно на любом из станов.$t$),
  ('{sections,4,heading,ru}', $t$Большой нотный стан$t$, $t$Фортепианная система$t$),
  ('{summary,ru}', $t$Читайте ноты левой руки в басовом ключе, а затем обе руки на большом нотном стане.$t$, $t$Читайте ноты левой руки в басовом ключе, а затем партии обеих рук в фортепианной системе.$t$),
  ('{title,ru}', $t$Басовый ключ и большой нотный стан$t$, $t$Басовый ключ и фортепианная система$t$);

create temporary table retold (entry text, was text, now text) on commit drop;
insert into retold values
  ('1e8d12a8a878ebc3', $t$Большой нотный стан$t$, $t$Фортепианная система$t$),
  ('23c0d8e15fcee3dc', $t$Басовый ключ и большой нотный стан$t$, $t$Басовый ключ и фортепианная система$t$),
  ('51f6b1a21500d781', $t$Читайте ноты левой руки в басовом ключе, а затем обе руки на большом нотном стане.$t$, $t$Читайте ноты левой руки в басовом ключе, а затем партии обеих рук в фортепианной системе.$t$),
  ('6644c5deb4900af7', $t$Большой нотный стан$t$, $t$Фортепианная система$t$),
  ('b8f181af8c75ab16', $t$— это скрипичный стан над басовым, соединённые скобкой. До первой октавы стоит между ними на короткой добавочной линейке и пишется в любом из станов.$t$, $t$— скрипичный и басовый станы, один над другим, соединённые скобкой. До первой октавы стоит между ними на короткой добавочной линейке, и записать её можно на любом из станов.$t$);

create temporary table remembered (src_hash text, was text, now text) on commit drop;
insert into remembered values
  ('21175edb0e67984a', $t$Басовый ключ и большой нотный стан$t$, $t$Басовый ключ и фортепианная система$t$),
  ('59aa76520fa7256d', $t$Читайте ноты левой руки в басовом ключе, а затем обе руки на большом нотном стане.$t$, $t$Читайте ноты левой руки в басовом ключе, а затем партии обеих рук в фортепианной системе.$t$),
  ('3e4e3e705a332d8b', $t$— это скрипичный стан над басовым, соединённые скобкой. До первой октавы стоит между ними на короткой добавочной линейке и пишется в любом из станов.$t$, $t$— скрипичный и басовый станы, один над другим, соединённые скобкой. До первой октавы стоит между ними на короткой добавочной линейке, и записать её можно на любом из станов.$t$);

do $$
declare
  edit record;
begin
  if exists (select from reworded left join public.content_items as item on item.kind = 'lesson' and item.id = 'bass-clef'
      where item.body #>> reworded.path is distinct from reworded.was)
    or exists (select from retold left join public.content_catalogs as catalog
      on catalog.kind = 'lesson' and catalog.id = 'bass-clef' and catalog.lang = 'ru'
      where catalog.entries -> retold.entry ->> 'tgt' is distinct from retold.was) then
    raise exception 'a text changed since it was read';
  end if;
  for edit in select * from reworded loop
    update public.content_items set body = jsonb_set(body, edit.path, to_jsonb(edit.now), false)
    where kind = 'lesson' and id = 'bass-clef';
  end loop;
  for edit in select * from retold loop
    update public.content_catalogs set entries = jsonb_set(entries, array[edit.entry, 'tgt'], to_jsonb(edit.now), false)
    where kind = 'lesson' and id = 'bass-clef' and lang = 'ru';
  end loop;
end
$$;

update public.content_items set version = left(md5(body::text), 16) where kind = 'lesson' and id = 'bass-clef';

update public.content_memory as memory set tgt = remembered.now
from remembered where memory.lang = 'ru' and memory.src_hash = remembered.src_hash and memory.tgt = remembered.was;
