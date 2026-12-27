-- The repeat sign’s Russian text says реприза by its own name.

do $$
declare
  place text[];
begin
  select array['sections', (entry.at - 1)::text, 'text', 'ru'] into place
  from public.content_items as item, jsonb_array_elements(item.body -> 'sections') with ordinality as entry (section, at)
  where item.kind = 'document' and item.id = 'glossary' and entry.section ->> 'id' = 'repeat-sign';
  if (select body #>> place from public.content_items where kind = 'document' and id = 'glossary')
      is distinct from $t$Две точки у двойной тактовой черты: повторить музыку между знаками, а если знак один — с начала.$t$ then
    raise exception 'the repeat sign changed since it was read';
  end if;
  update public.content_items set body = jsonb_set(body, place, to_jsonb($t$Реприза, или знак повторения, — две точки у двойной тактовой черты: повторить музыку между знаками, а если знак один — с начала.$t$::text), false)
  where kind = 'document' and id = 'glossary';
  update public.content_items set version = left(md5(body::text), 16) where kind = 'document' and id = 'glossary';
end
$$;
