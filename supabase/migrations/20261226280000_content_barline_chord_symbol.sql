-- Barline and chord symbol, the words the rest of the app uses, in the glossary and three lessons. Russian is unchanged.

create temporary table reworded (kind text, id text, path text[], was text, now text) on commit drop;
insert into reworded values
  ('document', 'glossary', '{sections,5,text,en}', $t$A group of beats between two bar lines; the time signature says how many beats and of what length.$t$, $t$A group of beats between two barlines; the time signature says how many beats and of what length.$t$),
  ('document', 'glossary', '{sections,6,heading,en}', $t$Bar line$t$, $t$Barline$t$),
  ('lesson', 'bass-and-chords', '{sections,0,blocks,0,text,en}', $t$gives only chord names. Play each one with two hands: the left hand plays the root low, the right hand plays the chord near middle C.$t$, $t$gives only chord symbols. Play each one with two hands: the left hand plays the root low, the right hand plays the chord near middle C.$t$),
  ('lesson', 'bass-and-chords', '{summary,en}', $t$Turn chord names into music: the bass in the left hand, the chord in the right.$t$, $t$Turn chord symbols into music: the bass in the left hand, the chord in the right.$t$),
  ('lesson', 'intermediate-piano-playing/natural-sign', '{sections,1,heading,en}', $t$It lasts until the bar line$t$, $t$It lasts until the barline$t$),
  ('lesson', 'called-to-play/playing-by-chords', '{sections,0,blocks,0,text,en}', $t$prints only the chord names above a song’s words. You make up the accompaniment from them, so one chart lets you play any song in any key.$t$, $t$prints only the chord symbols above a song’s words. You make up the accompaniment from them, so one chart lets you play any song in any key.$t$);

create temporary table resourced (kind text, id text, was text, now text) on commit drop;
insert into resourced values
  ('lesson', 'bass-and-chords', $t$summary: "Turn chord names into music: the bass in the left hand, the chord in the right."$t$, $t$summary: "Turn chord symbols into music: the bass in the left hand, the chord in the right."$t$),
  ('lesson', 'bass-and-chords', $t$**A chord chart** gives only chord names. Play each one with two hands: the left hand plays the root low, the right hand plays the chord near middle C.$t$, $t$**A chord chart** gives only chord symbols. Play each one with two hands: the left hand plays the root low, the right hand plays the chord near middle C.$t$),
  ('lesson', 'intermediate-piano-playing/natural-sign', $t$## It lasts until the bar line$t$, $t$## It lasts until the barline$t$),
  ('lesson', 'called-to-play/playing-by-chords', $t$**A chord chart** prints only the chord names above a song’s words. You make up the accompaniment from them, so one chart lets you play any song in any key.$t$, $t$**A chord chart** prints only the chord symbols above a song’s words. You make up the accompaniment from them, so one chart lets you play any song in any key.$t$);

create temporary table retold (kind text, id text, gone text[], entries jsonb) on commit drop;
insert into retold values
  ('lesson', 'bass-and-chords', array['03f2a966e8724c1b', 'c9921ec0d470bc3b'], $t${"3e77e50d800633c0":{"context":"summary","src":"Turn chord symbols into music: the bass in the left hand, the chord in the right.","state":"translated","tgt":"Превращайте названия аккордов в музыку: бас в левой руке, аккорд в правой."},"47779667ead81130":{"context":"text","src":"gives only chord symbols. Play each one with two hands: the left hand plays the root low, the right hand plays the chord near middle C.","state":"translated","tgt":"даёт только названия аккордов. Каждый играйте двумя руками: левая берёт основной тон внизу, правая — весь аккорд около до первой октавы."}}$t$::jsonb),
  ('lesson', 'intermediate-piano-playing/natural-sign', array['62b32891ee6ac4cc'], $t${"8e42be431b155530":{"context":"heading","src":"It lasts until the barline","state":"translated","tgt":"Действует до конца такта"}}$t$::jsonb),
  ('lesson', 'called-to-play/playing-by-chords', array['3b2137735f7b2ac2'], $t${"1d4780f49e0efd85":{"context":"text","src":"prints only the chord symbols above a song’s words. You make up the accompaniment from them, so one chart lets you play any song in any key.","state":"translated","tgt":"показывает над словами песни только названия аккордов. Аккомпанемент вы строите по ним сами, поэтому так можно играть любую песню в любой тональности."}}$t$::jsonb);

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
  select 'barline-chord-symbol', item.kind, item.id, true, to_jsonb(item)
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
  ('ru', 'a5fb43dd71925c14', $t$Turn chord symbols into music: the bass in the left hand, the chord in the right.$t$, $t$Превращайте названия аккордов в музыку: бас в левой руке, аккорд в правой.$t$),
  ('ru', '2f41f3aed2fc89a3', $t$gives only chord symbols. Play each one with two hands: the left hand plays the root low, the right hand plays the chord near middle C.$t$, $t$даёт только названия аккордов. Каждый играйте двумя руками: левая берёт основной тон внизу, правая — весь аккорд около до первой октавы.$t$),
  ('ru', '9c5e701d99f868f2', $t$It lasts until the barline$t$, $t$Действует до конца такта$t$),
  ('ru', 'bfe9763bd8c52910', $t$prints only the chord symbols above a song’s words. You make up the accompaniment from them, so one chart lets you play any song in any key.$t$, $t$показывает над словами песни только названия аккордов. Аккомпанемент вы строите по ним сами, поэтому так можно играть любую песню в любой тональности.$t$)
on conflict (lang, src_hash) do nothing;
