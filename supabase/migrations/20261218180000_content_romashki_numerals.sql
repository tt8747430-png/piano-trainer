-- Romashki, the catalog's one degree song, is written in the progression library's numerals with a beat count
-- (`V7:2`): one numeral notation. The old degree tokens (`i:min:4`, `V:=sus4:2`) are read no more. The row as it
-- was is kept in private.content_rollback under the batch 't7-degree-numerals'.

insert into private.content_rollback (batch, kind, id, existed, item)
select 't7-degree-numerals', kind, id, true, to_jsonb(content_items)
from public.content_items
where kind = 'piece' and id = 'romashki'
on conflict (batch, kind, id) do nothing;

update public.content_items
set body = jsonb_set(body, '{progression}', '[{"kind":"verse","lines":["i:4 iv:2 Vsus4:2 i:4","iv(no7):2 ♭VIIsus4:2 v(no7):2 I(no7):2 I(no7)/3:2 iv(no7):2","♭VIIsus4:1 ♭VII(no7):1 ♭III(no7):2 ♭VI(no7):2 iv(no7):2","ii°(no9):4 Vsus4:2 V(no7):2"]},{"kind":"chorus","lines":["i:2 iv:2 ♭VIIsus2:1 ♭VII(no7):1 ♭III:1 V/iv:1","iv:2 i(no7)/3:2 ii°(no9):2 Vsus4:1 V(no7):1"]},{"kind":"chorus","last":true,"lines":["i:2 iv:2 ♭VIIsus2:1 ♭VII(no7):1 ♭III:1 V/iv:1","iv:2 i(no7)/3:2 ii°(no9):1 V(no7):1 i6:2"]}]'::jsonb)
where kind = 'piece' and id = 'romashki';

update public.content_items
set version = left(md5(body::text), 16)
where kind = 'piece' and id = 'romashki';
