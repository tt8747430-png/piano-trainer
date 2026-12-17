create extension if not exists pg_jsonschema with schema extensions;

create schema if not exists private;

create table if not exists private.content_schemas (
  kind text primary key,
  schema jsonb not null
);

revoke all on private.content_schemas from public, anon, authenticated;

insert into private.content_schemas (kind, schema) values
  ('style', $schema${"type":"object","properties":{"id":{"type":"string","pattern":"\\S"},"order":{"type":"integer","minimum":1},"family":{"enum":["pop","rock","ballad","worship","hymn","hiphop","disco","funk","reggae","latin","jazz","blues","classical"],"type":"string"},"name":{"type":"object","properties":{"en":{"type":"string","pattern":"\\S"},"ru":{"type":"string","pattern":"\\S"}},"required":["en","ru"],"additionalProperties":false},"tempo":{"type":"integer","minimum":1},"meter":{"enum":["2/4","3/4","4/4","6/8","12/8"],"type":"string"},"swing":{"type":"boolean"},"bass":{"enum":["bassElectric","bassUpright"],"type":"string"},"variations":{"type":"array","items":{"type":"object","properties":{"rh":{"enum":["b1","b2","b3","b4","t1","t2","t3","t4","t5","c3","inv","p51","p52","p53","s6u","s6d","oc","ocs","chd","r1","r2","r3","r4","r4b","g1","g2","g3","g4","g5","g6","mel","melE","melH","x1","flow","sync","bal","rock","blu","rnb","jaz","hip","sal","fun","cty"],"type":"string"},"lh":{"enum":["o","r","h","dot","wide","climb","q","alt","walk","fig","bro","pop","sync","bal","rock","shuf","rnb","sal","fun","gos","fifth","tenth","step","wlk","shell","chs","str"],"type":"string"},"bass":{"type":"string","pattern":"^[Rr58A3a._]+$"},"drums":{"$ref":"#/definitions/shared0"},"fill":{"type":"object","properties":{"bass":{"type":"string","pattern":"^[Rr58A3a._]+$"},"drums":{"$ref":"#/definitions/shared0"}},"required":[],"additionalProperties":false},"crash":{"type":"boolean"}},"required":["rh","lh"],"additionalProperties":false},"minItems":1}},"required":["id","order","family","name","tempo","variations"],"additionalProperties":false,"$schema":"http://json-schema.org/draft-07/schema#","definitions":{"shared0":{"additionalProperties":{"pattern":"^[Xxo.]+$","type":"string"},"propertyNames":{"enum":["kick","snare","rim","hatClosed","hatOpen","hatPedal","ride","rideBell","crash","tomHigh","tomMid","tomFloor"],"type":"string"},"type":"object"}}}$schema$::jsonb)
on conflict (kind) do update set schema = excluded.schema;

alter table public.content_items drop constraint if exists content_items_kind_check;
alter table public.content_items add constraint content_items_kind_check
  check (kind in ('piece', 'lesson', 'course', 'journey', 'catalog', 'pattern', 'progression', 'exercise', 'book', 'collection', 'template', 'style'));
