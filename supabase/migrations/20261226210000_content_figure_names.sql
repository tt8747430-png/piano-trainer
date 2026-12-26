-- Five right-hand figures lose the method book's codes ("5.1", "6th↑") from their names; the pattern keeps its number.
-- The rows change only at the version they were read at; private.content_rollback (batch 'figure-names') keeps them as they
-- were.

do $$
begin
  if (select count(*) from public.content_items where kind = 'figure' and ((id = 'rh-p51' and version = 'f3fcea6b98b9d31e') or (id = 'rh-p52' and version = '96895ef377fd1adc') or (id = 'rh-p53' and version = '00d3e3b6a66c282b') or (id = 'rh-s6d' and version = 'f2c991184ead5d41') or (id = 'rh-s6u' and version = '54703adfb36d969c'))) <> 5 then
    raise exception 'a figure changed since it was read';
  end if;
end
$$;

insert into private.content_rollback (batch, kind, id, existed, item)
select 'figure-names', kind, id, true, to_jsonb(content_items)
from public.content_items
where kind = 'figure' and id in ('rh-p51', 'rh-p52', 'rh-p53', 'rh-s6d', 'rh-s6u')
on conflict (batch, kind, id) do nothing;

update public.content_items
set body = jsonb_set(body, '{name}', $m${"en": "The ♭7 under the root", "ru": "♭7 под основным тоном"}$m$::jsonb)
where kind = 'figure' and id = 'rh-p51';

update public.content_items
set body = jsonb_set(body, '{name}', $m${"en": "Falling line 1–7–♭7–6", "ru": "Нисходящая линия 1–7–♭7–6"}$m$::jsonb)
where kind = 'figure' and id = 'rh-p52';

update public.content_items
set body = jsonb_set(body, '{name}', $m${"en": "The 3rd moves 3–2–4–3", "ru": "Терция движется 3–2–4–3"}$m$::jsonb)
where kind = 'figure' and id = 'rh-p53';

update public.content_items
set body = jsonb_set(body, '{name}', $m${"en": "Falling sixths", "ru": "Нисходящие сексты"}$m$::jsonb)
where kind = 'figure' and id = 'rh-s6d';

update public.content_items
set body = jsonb_set(body, '{name}', $m${"en": "Rising sixths", "ru": "Восходящие сексты"}$m$::jsonb)
where kind = 'figure' and id = 'rh-s6u';

update public.content_items
set version = left(md5(body::text), 16)
where kind = 'figure' and id in ('rh-p51', 'rh-p52', 'rh-p53', 'rh-s6d', 'rh-s6u');
