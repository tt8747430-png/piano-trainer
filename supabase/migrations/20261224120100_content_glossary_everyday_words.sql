-- Glossary terms that are also everyday words in a language are not linked from lesson text there (T29).
-- Source: piano-data/content/glossary.json. Run after 20261224120000 (the document schema that takes everydayWordIn).
update public.content_items
set body = jsonb_set(body, '{sections}', (
  select jsonb_agg(case when everyday is null then term else term || jsonb_build_object('everydayWordIn', everyday) end order by place)
  from jsonb_array_elements(body->'sections') with ordinality as terms(term, place)
  left join (values
    ('form', '["en", "ru"]'::jsonb),
    ('key', '["en"]'::jsonb),
    ('natural', '["en"]'::jsonb),
    ('rest', '["en"]'::jsonb),
    ('whole-step', '["ru"]'::jsonb)
  ) as marked(id, everyday) on marked.id = term->>'id'
))
where kind = 'document' and id = 'glossary';

update public.content_items set version = left(md5(body::text), 16) where kind = 'document' and id = 'glossary';
