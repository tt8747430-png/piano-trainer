-- Metre in its British spelling, as the rest of the app is written.

create temporary table reworded (kind text, id text, path text[], was text, now text) on commit drop;
insert into reworded values
  ('document', 'glossary', '{sections,46,heading,en}', $t$Meter$t$, $t$Metre$t$),
  ('lesson', 'compound-meter', '{sections,0,blocks,0,lead,en}', $t$In simple meter$t$, $t$In simple metre$t$),
  ('lesson', 'compound-meter', '{sections,0,blocks,0,text,en}', $t$each beat splits into two eighth notes. In compound meter, each beat splits into three. Play two beats of each and compare.$t$, $t$each beat splits into two eighth notes. In compound metre, each beat splits into three. Play two beats of each and compare.$t$),
  ('lesson', 'compound-meter', '{title,en}', $t$Compound meter: 6/8 and 12/8$t$, $t$Compound metre: 6/8 and 12/8$t$),
  ('lesson', 'seven-types/accompanying-a-hymn', '{sections,0,blocks,0,steps,0,en}', $t$Find the key from its signature and last chord, and the meter from the time signature.$t$, $t$Find the key from its signature and last chord, and the metre from the time signature.$t$),
  ('lesson', 'rhythm-and-meter', '{title,en}', $t$Rhythm and meter$t$, $t$Rhythm and metre$t$),
  ('journey', 'foundations', '{chapters,1,title,en}', $t$Rhythm and meter$t$, $t$Rhythm and metre$t$);

create temporary table resourced (kind text, id text, was text, now text) on commit drop;
insert into resourced values
  ('lesson', 'compound-meter', $t$title: "Compound meter: 6/8 and 12/8"$t$, $t$title: "Compound metre: 6/8 and 12/8"$t$),
  ('lesson', 'compound-meter', $t$**In simple meter** each beat splits into two eighth notes. In compound meter, each beat splits into three. Play two beats of each and compare.$t$, $t$**In simple metre** each beat splits into two eighth notes. In compound metre, each beat splits into three. Play two beats of each and compare.$t$),
  ('lesson', 'seven-types/accompanying-a-hymn', $t$1. Find the key from its signature and last chord, and the meter from the time signature.$t$, $t$1. Find the key from its signature and last chord, and the metre from the time signature.$t$),
  ('lesson', 'rhythm-and-meter', $t$title: "Rhythm and meter"$t$, $t$title: "Rhythm and metre"$t$);

create temporary table retold (kind text, id text, gone text[], entries jsonb) on commit drop;
insert into retold values
  ('lesson', 'compound-meter', array['79a8653d3bc500be', 'd14224480e0d1a8f', 'e931b76d8627b14e'], $t${"64f7098f3efa6700":{"context":"title","src":"Compound metre: 6/8 and 12/8","state":"translated","tgt":"Размеры 6/8 и 12/8"},"413f4b92fd7c9bf1":{"context":"text","src":"each beat splits into two eighth notes. In compound metre, each beat splits into three. Play two beats of each and compare.","state":"translated","tgt":"каждая доля делится на две восьмые. В 6/8 и 12/8 каждая доля делится на три. Сыграйте по две доли каждого и сравните."},"f1f7da07991208e8":{"context":"lead","src":"In simple metre","state":"translated","tgt":"В 2/4, 3/4 и 4/4"}}$t$::jsonb),
  ('lesson', 'seven-types/accompanying-a-hymn', array['ad74da3f769cd46c'], $t${"33ddff258ba2b4aa":{"context":"steps","src":"Find the key from its signature and last chord, and the metre from the time signature.","state":"translated","tgt":"Определите тональность по ключевым знакам и последнему аккорду, а размер — по обозначению размера."}}$t$::jsonb),
  ('lesson', 'rhythm-and-meter', array['be68a20b83de3228'], $t${"b34e4d3d9afa2cda":{"context":"title","src":"Rhythm and metre","state":"translated","tgt":"Ритм и размер"}}$t$::jsonb);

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
  select 'metre', item.kind, item.id, true, to_jsonb(item)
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
  ('ru', '789369194ebf0556', $t$Compound metre: 6/8 and 12/8$t$, $t$Размеры 6/8 и 12/8$t$),
  ('ru', '5577ec7fca348226', $t$each beat splits into two eighth notes. In compound metre, each beat splits into three. Play two beats of each and compare.$t$, $t$каждая доля делится на две восьмые. В 6/8 и 12/8 каждая доля делится на три. Сыграйте по две доли каждого и сравните.$t$),
  ('ru', 'a37074a3b061beae', $t$In simple metre$t$, $t$В 2/4, 3/4 и 4/4$t$),
  ('ru', 'c9726cb8a75c0857', $t$Find the key from its signature and last chord, and the metre from the time signature.$t$, $t$Определите тональность по ключевым знакам и последнему аккорду, а размер — по обозначению размера.$t$),
  ('ru', '22e57cbf30c855b8', $t$Rhythm and metre$t$, $t$Ритм и размер$t$)
on conflict (lang, src_hash) do nothing;
