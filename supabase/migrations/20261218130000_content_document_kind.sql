create extension if not exists pg_jsonschema with schema extensions;

create schema if not exists private;

create table if not exists private.content_schemas (
  kind text primary key,
  schema jsonb not null
);

revoke all on private.content_schemas from public, anon, authenticated;

insert into private.content_schemas (kind, schema) values
  ('document', $schema${"type":"object","properties":{"id":{"enum":["guide","privacy","terms","credits"],"type":"string"},"updated":{"type":"string","format":"date"},"sections":{"type":"array","items":{"type":"object","properties":{"id":{"type":"string","pattern":"\\S"},"heading":{"$ref":"#/definitions/shared0"},"text":{"$ref":"#/definitions/shared0"},"steps":{"type":"array","items":{"$ref":"#/definitions/shared0"}}},"required":["id","heading"],"additionalProperties":false}},"credits":{"type":"array","items":{"type":"object","properties":{"name":{"type":"string","pattern":"\\S"},"for":{"$ref":"#/definitions/shared0"},"by":{"type":"string","pattern":"\\S"},"licence":{"$ref":"#/definitions/shared0"}},"required":["name","for"],"additionalProperties":false}}},"required":["id","sections"],"additionalProperties":false,"$schema":"http://json-schema.org/draft-07/schema#","definitions":{"shared0":{"additionalProperties":false,"properties":{"en":{"pattern":"\\S","type":"string"},"ru":{"pattern":"\\S","type":"string"}},"required":["en","ru"],"type":"object"}}}$schema$::jsonb)
on conflict (kind) do update set schema = excluded.schema;

alter table public.content_items drop constraint if exists content_items_kind_check;
alter table public.content_items add constraint content_items_kind_check
  check (kind in ('piece', 'lesson', 'course', 'journey', 'catalog', 'pattern', 'progression', 'exercise', 'book', 'collection', 'template', 'style', 'figure', 'document'));
