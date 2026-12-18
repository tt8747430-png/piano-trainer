-- Meter, key and tempo change at any bar: each is a mark at the start of the bar it changes (`{meter=2/4}`,
-- `{meter=7/8 group=2+2+3}`, `{key=D}`, `{tempo=120 unit=4 text="..."}`) and holds until the next one; a section mark
-- (`{chorus}`) no longer carries a key or meter. A section that named none played in the song's own, so the step
-- writes the song's key or meter back where such a section follows a changed one. Each body here was converted from the
-- published snapshot by the app's own carry-forward step (`changesOntoBars`, entities/piece/model/bar-changes-step.ts),
-- the one that moves saved songs. Every row is kept as it was in private.content_rollback under the batch
-- 't8-bar-meter-key' first; a row only moves while it still holds the line 20261218190000 wrote (its version changed there, so the body is the guard), and the migration stops if
-- any piece still has a section mark holding a key or meter. Each moved row's version is recomputed from its body.

insert into private.content_rollback (batch, kind, id, existed, item)
select 't8-bar-meter-key', kind, id, true, to_jsonb(content_items)
from public.content_items
where kind = 'piece' and id in ('bz10')
on conflict (batch, kind, id) do nothing;

update public.content_items
set body = $body${"id":"bz10","key":"Dm","kind":"song","meter":"4/4","tempo":76,"title":"Белоснежные одежды","source":{"book":"bozhe-spasibo","page":30,"number":10},"credits":[{"role":"words","names":"Л. Татаренко"},{"role":"music","names":"М. Мельничук"}],"pattern":"r4","titleEn":"Snow-white robes","lines":["{verse} Dm C Gm Gm/E@2-Asus4@1-A7@1","Dm@1-Edim@1-Dm/F@2 F#dim-Gm Gm/E-Dm/F Gm/E-Asus4","A7@2","{chorus} {meter=2/4} Dm-Edim Dm/F-F#dim Gm Gm","C C F Asus4-A7","Dm-Edim Dm/F-F#dim Gm Edim","Asus4 A","{ending} {meter=4/4} Dm Dm"]}$body$::jsonb
where kind = 'piece' and id = 'bz10' and body->'lines' ? '{chorus meter=2/4} Dm-Edim Dm/F-F#dim Gm Gm';

update public.content_items
set version = left(md5(body::text), 16)
where kind = 'piece' and id in ('bz10');

do $$
declare
  left_over text;
begin
  select string_agg(id, ', ' order by id) into left_over
  from public.content_items
  where kind = 'piece'
    and (jsonb_path_exists(body, '$.lines[*] ? (@ like_regex "^[{][a-z-]+( [^}]*)? (key|meter)=")')
      or jsonb_path_exists(body, '$.progression[*] ? (@ like_regex "^[{][a-z-]+( [^}]*)? (key|meter)=")')
      or jsonb_path_exists(body, '$.versions[*].music.lines[*] ? (@ like_regex "^[{][a-z-]+( [^}]*)? (key|meter)=")'));
  if left_over is not null then
    raise exception 'pieces whose section marks still hold a key or meter: %', left_over;
  end if;
end
$$;
