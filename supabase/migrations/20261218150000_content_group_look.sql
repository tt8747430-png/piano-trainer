insert into private.content_schemas (kind, schema) values
  ('group', $schema${"type":"object","properties":{"id":{"type":"string","pattern":"\\S"},"of":{"enum":["progression-style","style-family","exercise-shelf","exercise-group","rh-figure-group","lh-figure-group"],"type":"string"},"order":{"type":"integer","minimum":1},"name":{"type":"object","properties":{"en":{"type":"string","pattern":"\\S"},"ru":{"type":"string","pattern":"\\S"}},"required":["en","ru"],"additionalProperties":false},"shelf":{"type":"string","pattern":"\\S"},"paint":{"enum":["plain","sand","sky","grass","yellow","lilac"],"type":"string"},"picture":{"enum":["keys","staff","arc","roman","roll","drill","swing","sixdim","chart","metro","needle","lens","circle"],"type":"string"},"icon":{"enum":["hand","book"],"type":"string"}},"required":["id","of","order","name"],"additionalProperties":false,"$schema":"http://json-schema.org/draft-07/schema#"}$schema$::jsonb)
on conflict (kind) do update set schema = excluded.schema;

update public.content_items set body = body || '{"paint": "grass", "picture": "drill", "icon": "hand"}'::jsonb where kind = 'group' and id = 'exercise-shelf/technique';
update public.content_items set body = body || '{"paint": "lilac", "picture": "sixdim", "icon": "book"}'::jsonb where kind = 'group' and id = 'exercise-shelf/jazz';
update public.content_items set body = body || '{"paint": "sand"}'::jsonb where kind = 'group' and id = 'exercise-group/scales';
update public.content_items set body = body || '{"paint": "sand"}'::jsonb where kind = 'group' and id = 'exercise-group/arpeggios';
update public.content_items set body = body || '{"paint": "lilac"}'::jsonb where kind = 'group' and id = 'exercise-group/barryHarris';
update public.content_items set body = body || '{"paint": "sky"}'::jsonb where kind = 'group' and id = 'exercise-group/jonny';
update public.content_items set body = body || '{"paint": "grass"}'::jsonb where kind = 'group' and id = 'exercise-group/virtuoso';
update public.content_items set body = body || '{"paint": "grass"}'::jsonb where kind = 'group' and id = 'exercise-group/fiveFinger';
update public.content_items set version = left(md5(body::text), 16) where kind = 'group' and body->>'of' in ('exercise-shelf', 'exercise-group');
