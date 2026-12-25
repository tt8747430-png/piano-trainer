-- Major sevenths and ninths in lessons are written as the app itself writes them: Cmaj7, Fmaj9, Cm(maj9).
-- Each row changes only at the version it was read at. Lessons change with their Markdown source and Russian catalog.
-- Tensions also loses an English caption that showed on the Russian page; its degrees already say the same.

create temporary table respelled (kind text, id text, version text) on commit drop;
insert into respelled values
  ('lesson', 'seventh-chords', '9ea122bab509d5d3'),
  ('lesson', 'gorshkov/sevenths-in-a-song', '1a8e7355d97eefbe'),
  ('lesson', 'gorshkov/ninths-in-a-song', 'cc9ed4c6007f1ee3'),
  ('lesson', 'gorshkov/thinking-in-degrees', '0e5d3b1a63fd8ecd'),
  ('lesson', 'gorshkov/melodic-figuration', 'd822e55e607a3797'),
  ('lesson', 'gospel-progressions', 'eafdeb2db8b6821c'),
  ('lesson', 'ninth-chords', '1ccb06549e69a5a5'),
  ('lesson', 'two-five-one', '3f1d8364c1db75d3'),
  ('lesson', 'jazz-voicings', 'fdb99550ea791cf9'),
  ('lesson', 'rootless-voicings', '6f7cdaf217cf3359'),
  ('lesson', 'locked-hands', '513f2a8d778746ca'),
  ('lesson', 'scales-through-the-changes', 'd82c54f29d406707'),
  ('lesson', 'tensions', 'ece22e223b66b199'),
  ('lesson', 'guide-tones', '91fa96f28eaa5d9f'),
  ('lesson', 'called-to-play-2/seventh-by-the-key', 'f18467ac2c505979'),
  ('lesson', 'my-practice-plan/chord-shapes', 'b4dee056bc1d1bef'),
  ('lesson', 'my-practice-plan/chord-fingering', 'fa4c6384ca53405b'),
  ('lesson', 'gorshkov/chord-pulse', '1c47e1b090e2330d'),
  ('lesson', 'my-practice-plan/voicings', 'f400c829695cd800'),
  ('lesson', 'sixth-and-sus-chords', '0c4ad2e859b13363'),
  ('progression', 'line-cliche', '2a203824a2756e0f'),
  ('lesson', 'reading-chord-symbols', 'aac4ac67d8747824'),
  ('lesson', 'chord-family', '7032af70d46dcc0d'),
  ('lesson', 'reharmonising-a-melody', 'bed57045036b4658'),
  ('lesson', 'gospel-reharmonisation', '7055bd5308194248'),
  ('piece', 'romashki', '36700b04a157c416');

delete from respelled using public.content_items as item
where item.kind = respelled.kind and item.id = respelled.id and item.version <> respelled.version;

update public.content_items as item
set body = regexp_replace(regexp_replace(item.body::text, '([A-G][b#♭♯]?)mMaj([0-9]+)', '\1m(maj\2)', 'g'), 'Maj(?=[0-9])', 'maj', 'g')::jsonb
from respelled where item.kind = respelled.kind and item.id = respelled.id;

update public.content_items set body = replace(body::text, '"caption": "11 over 3", ', '')::jsonb
where kind = 'lesson' and id = 'tensions' and exists (select from respelled where id = 'tensions');

update public.content_items as item set version = left(md5(item.body::text), 16)
from respelled where item.kind = respelled.kind and item.id = respelled.id;

update public.content_sources as source
set source_md = replace(regexp_replace(regexp_replace(source.source_md, '([A-G][b#♭♯]?)mMaj([0-9]+)', '\1m(maj\2)', 'g'), 'Maj(?=[0-9])', 'maj', 'g'), ' caption="11 over 3"', ''), rev = source.rev + 1
from respelled where source.kind = respelled.kind and source.id = respelled.id;

update public.content_catalogs as catalog
set entries = (entries - array['d8e70d6fb2734bac']) || $t${"28b5adcfe3cb4b4c":{"context":"summary","src":"Add a fourth note to a chord. The key tells you whether it is maj7 or 7.","state":"translated","tgt":"Добавьте к аккорду четвёртый звук. Тональность подскажет, maj7 это или 7."}}$t$::jsonb
from respelled where catalog.kind = respelled.kind and catalog.id = respelled.id and catalog.id = 'called-to-play-2/seventh-by-the-key' and catalog.lang = 'ru';

update public.content_catalogs as catalog
set entries = (entries - array['d0777bc43f98f6f7']) || $t${"835a6904f647ee77":{"context":"callout","src":"A major triad can also grow into maj7 or maj9.","state":"translated","tgt":"Мажорное трезвучие можно расширить и до maj7 или maj9, если позволяет гармония."}}$t$::jsonb
from respelled where catalog.kind = respelled.kind and catalog.id = respelled.id and catalog.id = 'gorshkov/chord-pulse' and catalog.lang = 'ru';

update public.content_catalogs as catalog
set entries = (entries - array['61e312ce54cff77b']) || $t${"ef8f03eefa8b691b":{"context":"steps","src":"A major triad at rest takes maj7.","state":"translated","tgt":"Устойчивое мажорное трезвучие получает maj7."}}$t$::jsonb
from respelled where catalog.kind = respelled.kind and catalog.id = respelled.id and catalog.id = 'gorshkov/sevenths-in-a-song' and catalog.lang = 'ru';

update public.content_catalogs as catalog
set entries = (entries - array['00e8f6b0a5c12491']) || $t${"12702d5074856031":{"context":"text","src":"adds a 7th on top of the triad. maj7, 7 and m7 are the three you will play most.","state":"translated","tgt":"добавляет септиму поверх трезвучия. maj7, 7 и m7 — три, которые вы будете играть чаще всего."}}$t$::jsonb
from respelled where catalog.kind = respelled.kind and catalog.id = respelled.id and catalog.id = 'my-practice-plan/chord-shapes' and catalog.lang = 'ru';

update public.content_catalogs as catalog
set entries = (entries - array['5719ab5a719444b5']) || $t${"39bf1bba7f739cd5":{"context":"callout","src":"A plain 9 includes the minor 7th. maj9 includes the major 7th.","state":"translated","tgt":"Простая 9 включает малую септиму. maj9 включает большую."}}$t$::jsonb
from respelled where catalog.kind = respelled.kind and catalog.id = respelled.id and catalog.id = 'ninth-chords' and catalog.lang = 'ru';

update public.content_catalogs as catalog
set entries = (entries - array['10dc5e45dc94c53c']) || $t${"ba7ad1250164565c":{"context":"text","src":"counts up the major scale from the root. 7 is the exception: a plain 7 is the minor 7th. maj7, M7 or Δ is the major 7th.","state":"translated","tgt":"отсчитывает ступени мажорной гаммы от основного тона. Исключение — 7: просто 7 означает малую септиму. maj7, M7 или Δ — большую."}}$t$::jsonb
from respelled where catalog.kind = respelled.kind and catalog.id = respelled.id and catalog.id = 'reading-chord-symbols' and catalog.lang = 'ru';

update public.content_catalogs as catalog set source_rev = source.rev
from public.content_sources as source, respelled
where source.kind = catalog.kind and source.id = catalog.id and source.kind = respelled.kind and source.id = respelled.id
  and catalog.source_rev = source.rev - 1;

update public.content_memory set src = $t$Add a fourth note to a chord. The key tells you whether it is maj7 or 7.$t$, tgt = $t$Добавьте к аккорду четвёртый звук. Тональность подскажет, maj7 это или 7.$t$, src_hash = 'ee48a39f32e64220'
where lang = 'ru' and src_hash = '2308273fc8a80d80';
update public.content_memory set src = $t$A major triad can also grow into maj7 or maj9.$t$, tgt = $t$Мажорное трезвучие можно расширить и до maj7 или maj9, если позволяет гармония.$t$, src_hash = 'f98bf6a477ea6a5f'
where lang = 'ru' and src_hash = '18680ee467bb751f';
update public.content_memory set src = $t$A major triad at rest takes maj7.$t$, tgt = $t$Устойчивое мажорное трезвучие получает maj7.$t$, src_hash = '86098c2996493288'
where lang = 'ru' and src_hash = 'df10e609bc056da8';
update public.content_memory set src = $t$adds a 7th on top of the triad. maj7, 7 and m7 are the three you will play most.$t$, tgt = $t$добавляет септиму поверх трезвучия. maj7, 7 и m7 — три, которые вы будете играть чаще всего.$t$, src_hash = 'be7e75cb018e1704'
where lang = 'ru' and src_hash = 'd9696fab7fef8fa4';
update public.content_memory set src = $t$A plain 9 includes the minor 7th. maj9 includes the major 7th.$t$, tgt = $t$Простая 9 включает малую септиму. maj9 включает большую.$t$, src_hash = '4a0cd8da5eab913d'
where lang = 'ru' and src_hash = '2cb2493a2ecc735d';
update public.content_memory set src = $t$counts up the major scale from the root. 7 is the exception: a plain 7 is the minor 7th. maj7, M7 or Δ is the major 7th.$t$, tgt = $t$отсчитывает ступени мажорной гаммы от основного тона. Исключение — 7: просто 7 означает малую септиму. maj7, M7 или Δ — большую.$t$, src_hash = '1aaf2fe611e57849'
where lang = 'ru' and src_hash = '359915867945f529';
