-- Seven songs get the Russian names our lessons and the Russian hymnals already use.
-- The rows change only at the version they were read at; private.content_rollback (batch 'russian-titles') keeps them as they
-- were.

do $$
begin
  if (select count(*) from public.content_items where kind = 'piece' and ((id = 'aura-lee' and version = '81d5f056da76af96') or (id = 'friend' and version = 'c35fb59b256c4dc8') or (id = 'hot-cross-buns' and version = 'f0dad72a94e9b60b') or (id = 'kumbaya' and version = '64cb3b404b691633') or (id = 'lightly-row' and version = '0490310fbcbca749') or (id = 'shenandoah' and version = 'abcba081609c835d') or (id = 'wafriend' and version = '26a459f2f2976dd8'))) <> 7 then
    raise exception 'a piece changed since it was read';
  end if;
end
$$;

insert into private.content_rollback (batch, kind, id, existed, item)
select 'russian-titles', kind, id, true, to_jsonb(content_items)
from public.content_items
where kind = 'piece' and id in ('aura-lee', 'friend', 'hot-cross-buns', 'kumbaya', 'lightly-row', 'shenandoah', 'wafriend')
on conflict (batch, kind, id) do nothing;

update public.content_items
set body = jsonb_set(body, '{titleRu}', $m$"Аура Ли"$m$::jsonb)
where kind = 'piece' and id = 'aura-lee';

update public.content_items
set body = jsonb_set(body, '{titleRu}', $m$"Что за Друга мы имеем"$m$::jsonb)
where kind = 'piece' and id = 'friend';

update public.content_items
set body = jsonb_set(body, '{titleRu}', $m$"Горячие булочки"$m$::jsonb)
where kind = 'piece' and id = 'hot-cross-buns';

update public.content_items
set body = jsonb_set(body, '{titleRu}', $m$"Кумбая"$m$::jsonb)
where kind = 'piece' and id = 'kumbaya';

update public.content_items
set body = jsonb_set(body, '{titleRu}', $m$"Лодочка"$m$::jsonb)
where kind = 'piece' and id = 'lightly-row';

update public.content_items
set body = jsonb_set(body, '{titleRu}', $m$"Шенандоа"$m$::jsonb)
where kind = 'piece' and id = 'shenandoah';

update public.content_items
set body = jsonb_set(body, '{titleRu}', $m$"Что за Друга мы имеем"$m$::jsonb)
where kind = 'piece' and id = 'wafriend';

update public.content_items
set version = left(md5(body::text), 16)
where kind = 'piece' and id in ('aura-lee', 'friend', 'hot-cross-buns', 'kumbaya', 'lightly-row', 'shenandoah', 'wafriend');
