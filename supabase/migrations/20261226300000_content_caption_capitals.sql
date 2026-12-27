-- Captions under a lesson's switch start with a capital, in English and Russian.

create temporary table reworded (kind text, id text, path text[], was text, now text) on commit drop;
insert into reworded values
  ('lesson', 'cadences', '{sections,10,blocks,1,variants,2,caption,en}', $t$ends on V · a question$t$, $t$Ends on V · a question$t$),
  ('lesson', 'cadences', '{sections,10,blocks,1,variants,2,caption,ru}', $t$конец на V · вопрос$t$, $t$Конец на V · вопрос$t$),
  ('lesson', 'modulation', '{sections,1,blocks,1,variants,1,caption,en}', $t$the same Am is ii$t$, $t$The same Am is ii$t$),
  ('lesson', 'modulation', '{sections,1,blocks,1,variants,1,caption,ru}', $t$тот же Am — это ii$t$, $t$Тот же Am — это ii$t$),
  ('lesson', 'modulation', '{sections,3,blocks,1,variants,0,caption,ru}', $t$из C в D♭ через A♭7$t$, $t$Из C в D♭ через A♭7$t$),
  ('lesson', 'modulation', '{sections,3,blocks,1,variants,1,caption,ru}', $t$из C в D через A7$t$, $t$Из C в D через A7$t$);

create temporary table resourced (kind text, id text, was text, now text) on commit drop;
insert into resourced values
  ('lesson', 'cadences', $t${% variant label="Half" caption="ends on V · a question" %}$t$, $t${% variant label="Half" caption="Ends on V · a question" %}$t$),
  ('lesson', 'modulation', $t${% variant label="In G" caption="the same Am is ii" %}$t$, $t${% variant label="In G" caption="The same Am is ii" %}$t$);

create temporary table retold (kind text, id text, gone text[], entries jsonb) on commit drop;
insert into retold values
  ('lesson', 'cadences', array['91eacee39b948d8c'], $t${"b65a29c3c92f17ac":{"context":"variant.caption","src":"Ends on V · a question","state":"translated","tgt":"Конец на V · вопрос"}}$t$::jsonb),
  ('lesson', 'modulation', array['051b6c7318b666bc', '2784490b265b1518', '8bad358bdcd8e522'], $t${"051b6c7318b666bc":{"context":"variant.caption","src":"C to D♭, through A♭7","state":"translated","tgt":"Из C в D♭ через A♭7"},"2784490b265b1518":{"context":"variant.caption","src":"C to D, through A7","state":"translated","tgt":"Из C в D через A7"},"a7ef74ebfd8a4142":{"context":"variant.caption","src":"The same Am is ii","state":"translated","tgt":"Тот же Am — это ii"}}$t$::jsonb);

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
  select 'caption-capitals', item.kind, item.id, true, to_jsonb(item)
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
  ('ru', '5b3361408e5291b3', $t$Ends on V · a question$t$, $t$Конец на V · вопрос$t$),
  ('ru', 'bd378d461d20b17b', $t$The same Am is ii$t$, $t$Тот же Am — это ii$t$)
on conflict (lang, src_hash) do nothing;
