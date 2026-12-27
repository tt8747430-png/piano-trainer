-- The glossary names the notes before the first full bar a pickup, the word every lesson uses, so lessons link to it.

do $$
begin
  if not exists (select from public.content_items where kind = 'document' and id = 'glossary'
      and body #>> '{sections,82,heading,en}' = 'Upbeat') then
    raise exception 'the glossary changed since it was read';
  end if;
end
$$;

insert into private.content_rollback (batch, kind, id, existed, item)
select 'pickup', kind, id, true, to_jsonb(content_items)
from public.content_items where kind = 'document' and id = 'glossary'
on conflict (batch, kind, id) do nothing;

update public.content_items set body = jsonb_set(body, '{sections,82,heading,en}', '"Pickup"', false)
where kind = 'document' and id = 'glossary';

update public.content_items set version = left(md5(body::text), 16)
where kind = 'document' and id = 'glossary';
