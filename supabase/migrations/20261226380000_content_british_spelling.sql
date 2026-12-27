-- Towards, Saviour and Storey in their British spelling, as the rest of the app is written.

create temporary table reworded (kind text, id text, path text[], was text, now text) on commit drop;
insert into reworded values
  ('lesson', 'cadences', '{sections,2,blocks,0,text,en}', $t$Add a 7th to V and it pulls harder toward I. In C major, watch two notes move: B rises to C, and F falls to E.$t$, $t$Add a 7th to V and it pulls harder towards I. In C major, watch two notes move: B rises to C, and F falls to E.$t$),
  ('lesson', 'called-to-play/art-of-accompaniment', '{sections,5,blocks,2,title,en}', $t$Soon, Soon Our Savior Will Come$t$, $t$Soon, Soon Our Saviour Will Come$t$),
  ('lesson', 'called-to-play/art-of-accompaniment', '{sections,5,blocks,2,title,ru}', $t$Soon, Soon Our Savior Will Come$t$, $t$Soon, Soon Our Saviour Will Come$t$),
  ('lesson', 'called-to-play/art-of-accompaniment', '{sections,5,blocks,3,title,en}', $t$A Three-Story Old House$t$, $t$A Three-Storey Old House$t$),
  ('lesson', 'called-to-play/art-of-accompaniment', '{sections,5,blocks,3,title,ru}', $t$A Three-Story Old House$t$, $t$A Three-Storey Old House$t$),
  ('lesson', 'music-reading-training/lh-c-b-a', '{sections,1,blocks,0,text,en}', $t$In the left hand the thumb plays the highest note. So notes going up the staff move toward the thumb, and notes going down move toward finger 5.$t$, $t$In the left hand the thumb plays the highest note. So notes going up the staff move towards the thumb, and notes going down move towards finger 5.$t$),
  ('lesson', 'music-reading-training/lh-c-b-a', '{sections,1,heading,en}', $t$Up on the staff, toward the thumb$t$, $t$Up on the staff, towards the thumb$t$),
  ('lesson', 'gospel-reharmonisation', '{sections,2,blocks,0,text,en}', $t$Play the IV chord over the dominant’s root: F/G. It works as a soft dominant. It has no B, the 3rd that pushes toward home.$t$, $t$Play the IV chord over the dominant’s root: F/G. It works as a soft dominant. It has no B, the 3rd that pushes towards home.$t$),
  ('lesson', 'gospel-progressions', '{sections,2,blocks,0,text,en}', $t$This one climbs toward the dominant. The roots go up a 3rd, then one step at a time.$t$, $t$This one climbs towards the dominant. The roots go up a 3rd, then one step at a time.$t$),
  ('lesson', 'gospel-passing-chords', '{sections,4,blocks,0,ask,en}', $t$Play the chord that turns C toward F.$t$, $t$Play the chord that turns C towards F.$t$),
  ('lesson', 'my-practice-plan/diminished-chords', '{sections,0,blocks,0,text,en}', $t$stacks two minor 3rds: B, D, F. It is chord vii of a major key and pulls hard toward I.$t$, $t$stacks two minor 3rds: B, D, F. It is chord vii of a major key and pulls hard towards I.$t$),
  ('piece', 'house', '{title}', $t$A Three-Story Old House$t$, $t$A Three-Storey Old House$t$),
  ('piece', 'soon', '{title}', $t$Soon, Soon Our Savior Will Come$t$, $t$Soon, Soon Our Saviour Will Come$t$);

create temporary table resourced (kind text, id text, was text, now text) on commit drop;
insert into resourced values
  ('lesson', 'cadences', $t$Add a 7th to V and it pulls harder toward I. In C major, watch two notes move: B rises to C, and F falls to E.$t$, $t$Add a 7th to V and it pulls harder towards I. In C major, watch two notes move: B rises to C, and F falls to E.$t$),
  ('lesson', 'called-to-play/art-of-accompaniment', $t${% link title="Soon, Soon Our Savior Will Come" opens="piece" piece="soon" /%}$t$, $t${% link title="Soon, Soon Our Saviour Will Come" opens="piece" piece="soon" /%}$t$),
  ('lesson', 'called-to-play/art-of-accompaniment', $t${% link title="A Three-Story Old House" opens="piece" piece="house" /%}$t$, $t${% link title="A Three-Storey Old House" opens="piece" piece="house" /%}$t$),
  ('lesson', 'music-reading-training/lh-c-b-a', $t$## Up on the staff, toward the thumb$t$, $t$## Up on the staff, towards the thumb$t$),
  ('lesson', 'music-reading-training/lh-c-b-a', $t$In the left hand the thumb plays the highest note. So notes going up the staff move toward the thumb, and notes going down move toward finger 5.$t$, $t$In the left hand the thumb plays the highest note. So notes going up the staff move towards the thumb, and notes going down move towards finger 5.$t$),
  ('lesson', 'gospel-reharmonisation', $t$Play the IV chord over the dominant’s root: {% chord "F/G" /%}. It works as a soft dominant. It has no B, the 3rd that pushes toward home.$t$, $t$Play the IV chord over the dominant’s root: {% chord "F/G" /%}. It works as a soft dominant. It has no B, the 3rd that pushes towards home.$t$),
  ('lesson', 'gospel-progressions', $t$This one climbs toward the dominant. The roots go up a 3rd, then one step at a time.$t$, $t$This one climbs towards the dominant. The roots go up a 3rd, then one step at a time.$t$),
  ('lesson', 'gospel-passing-chords', $t$Play the chord that turns C toward F.$t$, $t$Play the chord that turns C towards F.$t$),
  ('lesson', 'my-practice-plan/diminished-chords', $t$**A diminished triad** stacks two minor 3rds: B, D, F. It is chord vii of a major key and pulls hard toward I.$t$, $t$**A diminished triad** stacks two minor 3rds: B, D, F. It is chord vii of a major key and pulls hard towards I.$t$);

create temporary table retold (kind text, id text, gone text[], entries jsonb) on commit drop;
insert into retold values
  ('lesson', 'cadences', array['4e4fd3e195da2f60'], $t${"16db348c90d6a0e7":{"context":"text","src":"Add a 7th to V and it pulls harder towards I. In C major, watch two notes move: B rises to C, and F falls to E.","state":"translated","tgt":"Добавьте к V септиму, и тяготение к I станет сильнее. В до мажоре следите за двумя звуками: си поднимается в до, фа опускается в ми."}}$t$::jsonb),
  ('lesson', 'called-to-play/art-of-accompaniment', array['5b74aa6f6df48aa0', 'a80654d3e9b5cda8'], $t${"17fb5fec894d6c49":{"context":"link.title","src":"Soon, Soon Our Saviour Will Come","state":"translated","tgt":"Soon, Soon Our Saviour Will Come"},"23a67c38c62caa55":{"context":"link.title","src":"A Three-Storey Old House","state":"translated","tgt":"A Three-Storey Old House"}}$t$::jsonb),
  ('lesson', 'music-reading-training/lh-c-b-a', array['36ed7c5f7d829876', '7b72010eb0494b6b'], $t${"f7a152e7588c58a6":{"context":"text","src":"In the left hand the thumb plays the highest note. So notes going up the staff move towards the thumb, and notes going down move towards finger 5.","state":"translated","tgt":"В левой руке первый палец играет самую высокую ноту. Поэтому вверх по стану — к первому пальцу, вниз — к пятому."},"d8571f4dd76a3c0e":{"context":"heading","src":"Up on the staff, towards the thumb","state":"translated","tgt":"Вверх по стану — к первому пальцу"}}$t$::jsonb),
  ('lesson', 'gospel-reharmonisation', array['5b487d5027ea180d'], $t${"b33880578c0f8c44":{"context":"text","src":"Play the IV chord over the dominant’s root: <1/>. It works as a soft dominant. It has no B, the 3rd that pushes towards home.","state":"translated","tgt":"Сыграйте аккорд IV над основным тоном доминанты: <1/>. Он звучит как мягкая доминанта. В нём нет си, терции, которая толкает домой."}}$t$::jsonb),
  ('lesson', 'gospel-progressions', array['38fd2c39187b1f48'], $t${"14c6d6e29111f899":{"context":"text","src":"This one climbs towards the dominant. The roots go up a 3rd, then one step at a time.","state":"translated","tgt":"Эта последовательность поднимается к доминанте. Основные тоны идут вверх на терцию, затем по одной ступени."}}$t$::jsonb),
  ('lesson', 'gospel-passing-chords', array['792e8a59ab9b10c2'], $t${"4c0513243c1093a1":{"context":"question","src":"Play the chord that turns C towards F.","state":"translated","tgt":"Сыграйте аккорд, который поворачивает C к F."}}$t$::jsonb),
  ('lesson', 'my-practice-plan/diminished-chords', array['778df739c113bd6a'], $t${"0b269b8a630fa81f":{"context":"text","src":"stacks two minor 3rds: B, D, F. It is chord vii of a major key and pulls hard towards I.","state":"translated","tgt":"складывается из двух малых терций: си, ре, фа. Это аккорд vii мажорной тональности, он сильно тянется к I."}}$t$::jsonb);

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
  select 'towards', item.kind, item.id, true, to_jsonb(item)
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
  ('ru', '843a57a594dd09a8', $t$Add a 7th to V and it pulls harder towards I. In C major, watch two notes move: B rises to C, and F falls to E.$t$, $t$Добавьте к V септиму, и тяготение к I станет сильнее. В до мажоре следите за двумя звуками: си поднимается в до, фа опускается в ми.$t$),
  ('ru', 'e6bfeaf6d1fa2cc1', $t$Soon, Soon Our Saviour Will Come$t$, $t$Soon, Soon Our Saviour Will Come$t$),
  ('ru', '45e3c96a2e510edd', $t$A Three-Storey Old House$t$, $t$A Three-Storey Old House$t$),
  ('ru', '789eaa20df6bb383', $t$In the left hand the thumb plays the highest note. So notes going up the staff move towards the thumb, and notes going down move towards finger 5.$t$, $t$В левой руке первый палец играет самую высокую ноту. Поэтому вверх по стану — к первому пальцу, вниз — к пятому.$t$),
  ('ru', '772c1e6f52d30378', $t$Up on the staff, towards the thumb$t$, $t$Вверх по стану — к первому пальцу$t$),
  ('ru', '1f44c5b25834539b', $t$Play the IV chord over the dominant’s root: <1/>. It works as a soft dominant. It has no B, the 3rd that pushes towards home.$t$, $t$Сыграйте аккорд IV над основным тоном доминанты: <1/>. Он звучит как мягкая доминанта. В нём нет си, терции, которая толкает домой.$t$),
  ('ru', 'da39c7a7414645e6', $t$This one climbs towards the dominant. The roots go up a 3rd, then one step at a time.$t$, $t$Эта последовательность поднимается к доминанте. Основные тоны идут вверх на терцию, затем по одной ступени.$t$),
  ('ru', 'be02e96a27d7f7b9', $t$Play the chord that turns C towards F.$t$, $t$Сыграйте аккорд, который поворачивает C к F.$t$),
  ('ru', 'f38ccab98f34aa9e', $t$stacks two minor 3rds: B, D, F. It is chord vii of a major key and pulls hard towards I.$t$, $t$складывается из двух малых терций: си, ре, фа. Это аккорд vii мажорной тональности, он сильно тянется к I.$t$)
on conflict (lang, src_hash) do nothing;
