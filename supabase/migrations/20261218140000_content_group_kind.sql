create extension if not exists pg_jsonschema with schema extensions;

create schema if not exists private;

create table if not exists private.content_schemas (
  kind text primary key,
  schema jsonb not null
);

revoke all on private.content_schemas from public, anon, authenticated;

insert into private.content_schemas (kind, schema) values
  ('group', $schema${"type":"object","properties":{"id":{"type":"string","pattern":"\\S"},"of":{"enum":["progression-style","style-family","exercise-shelf","exercise-group","rh-figure-group","lh-figure-group"],"type":"string"},"order":{"type":"integer","minimum":1},"name":{"type":"object","properties":{"en":{"type":"string","pattern":"\\S"},"ru":{"type":"string","pattern":"\\S"}},"required":["en","ru"],"additionalProperties":false},"shelf":{"type":"string","pattern":"\\S"}},"required":["id","of","order","name"],"additionalProperties":false,"$schema":"http://json-schema.org/draft-07/schema#"}$schema$::jsonb)
on conflict (kind) do update set schema = excluded.schema;

alter table public.content_items drop constraint if exists content_items_kind_check;
alter table public.content_items add constraint content_items_kind_check
  check (kind in ('piece', 'lesson', 'course', 'journey', 'catalog', 'pattern', 'progression', 'exercise', 'book', 'collection', 'template', 'style', 'figure', 'document', 'group'));

insert into public.content_items (kind, id, version, status, meta, body)
select 'group', v.id, left(md5(v.body::text), 16), 'published', v.meta, v.body
from (values
  ('progression-style/pop', '{"title":{"en":"Pop","ru":"Поп"}}'::jsonb, '{"id":"progression-style/pop","of":"progression-style","order":1,"name":{"en":"Pop","ru":"Поп"}}'::jsonb),
  ('progression-style/rock', '{"title":{"en":"Rock","ru":"Рок"}}'::jsonb, '{"id":"progression-style/rock","of":"progression-style","order":2,"name":{"en":"Rock","ru":"Рок"}}'::jsonb),
  ('progression-style/jazz', '{"title":{"en":"Jazz","ru":"Джаз"}}'::jsonb, '{"id":"progression-style/jazz","of":"progression-style","order":3,"name":{"en":"Jazz","ru":"Джаз"}}'::jsonb),
  ('progression-style/blues', '{"title":{"en":"Blues","ru":"Блюз"}}'::jsonb, '{"id":"progression-style/blues","of":"progression-style","order":4,"name":{"en":"Blues","ru":"Блюз"}}'::jsonb),
  ('progression-style/classical', '{"title":{"en":"Classical","ru":"Классика"}}'::jsonb, '{"id":"progression-style/classical","of":"progression-style","order":5,"name":{"en":"Classical","ru":"Классика"}}'::jsonb),
  ('progression-style/soul', '{"title":{"en":"R&B / Soul","ru":"R&B и соул"}}'::jsonb, '{"id":"progression-style/soul","of":"progression-style","order":6,"name":{"en":"R&B / Soul","ru":"R&B и соул"}}'::jsonb),
  ('progression-style/gospel', '{"title":{"en":"Gospel","ru":"Госпел"}}'::jsonb, '{"id":"progression-style/gospel","of":"progression-style","order":7,"name":{"en":"Gospel","ru":"Госпел"}}'::jsonb),
  ('progression-style/modal', '{"title":{"en":"Modal","ru":"Модальные"}}'::jsonb, '{"id":"progression-style/modal","of":"progression-style","order":8,"name":{"en":"Modal","ru":"Модальные"}}'::jsonb),
  ('progression-style/theory', '{"title":{"en":"Theory","ru":"Теория"}}'::jsonb, '{"id":"progression-style/theory","of":"progression-style","order":9,"name":{"en":"Theory","ru":"Теория"}}'::jsonb),
  ('style-family/pop', '{"title":{"en":"Pop","ru":"Поп"}}'::jsonb, '{"id":"style-family/pop","of":"style-family","order":1,"name":{"en":"Pop","ru":"Поп"}}'::jsonb),
  ('style-family/rock', '{"title":{"en":"Rock","ru":"Рок"}}'::jsonb, '{"id":"style-family/rock","of":"style-family","order":2,"name":{"en":"Rock","ru":"Рок"}}'::jsonb),
  ('style-family/ballad', '{"title":{"en":"Ballad","ru":"Баллада"}}'::jsonb, '{"id":"style-family/ballad","of":"style-family","order":3,"name":{"en":"Ballad","ru":"Баллада"}}'::jsonb),
  ('style-family/worship', '{"title":{"en":"Worship and gospel","ru":"Прославление и госпел"}}'::jsonb, '{"id":"style-family/worship","of":"style-family","order":4,"name":{"en":"Worship and gospel","ru":"Прославление и госпел"}}'::jsonb),
  ('style-family/hymn', '{"title":{"en":"Hymn","ru":"Гимн"}}'::jsonb, '{"id":"style-family/hymn","of":"style-family","order":5,"name":{"en":"Hymn","ru":"Гимн"}}'::jsonb),
  ('style-family/hiphop', '{"title":{"en":"Hip hop","ru":"Хип-хоп"}}'::jsonb, '{"id":"style-family/hiphop","of":"style-family","order":6,"name":{"en":"Hip hop","ru":"Хип-хоп"}}'::jsonb),
  ('style-family/disco', '{"title":{"en":"Disco","ru":"Диско"}}'::jsonb, '{"id":"style-family/disco","of":"style-family","order":7,"name":{"en":"Disco","ru":"Диско"}}'::jsonb),
  ('style-family/funk', '{"title":{"en":"Funk","ru":"Фанк"}}'::jsonb, '{"id":"style-family/funk","of":"style-family","order":8,"name":{"en":"Funk","ru":"Фанк"}}'::jsonb),
  ('style-family/reggae', '{"title":{"en":"Reggae","ru":"Регги"}}'::jsonb, '{"id":"style-family/reggae","of":"style-family","order":9,"name":{"en":"Reggae","ru":"Регги"}}'::jsonb),
  ('style-family/latin', '{"title":{"en":"Latin","ru":"Латина"}}'::jsonb, '{"id":"style-family/latin","of":"style-family","order":10,"name":{"en":"Latin","ru":"Латина"}}'::jsonb),
  ('style-family/jazz', '{"title":{"en":"Jazz","ru":"Джаз"}}'::jsonb, '{"id":"style-family/jazz","of":"style-family","order":11,"name":{"en":"Jazz","ru":"Джаз"}}'::jsonb),
  ('style-family/blues', '{"title":{"en":"Blues","ru":"Блюз"}}'::jsonb, '{"id":"style-family/blues","of":"style-family","order":12,"name":{"en":"Blues","ru":"Блюз"}}'::jsonb),
  ('style-family/classical', '{"title":{"en":"Classical","ru":"Классика"}}'::jsonb, '{"id":"style-family/classical","of":"style-family","order":13,"name":{"en":"Classical","ru":"Классика"}}'::jsonb),
  ('style-family/patterns', '{"title":{"en":"Piano patterns","ru":"Фактуры фортепиано"}}'::jsonb, '{"id":"style-family/patterns","of":"style-family","order":14,"name":{"en":"Piano patterns","ru":"Фактуры фортепиано"}}'::jsonb),
  ('exercise-shelf/technique', '{"title":{"en":"Finger technique","ru":"Техника пальцев"}}'::jsonb, '{"id":"exercise-shelf/technique","of":"exercise-shelf","order":1,"name":{"en":"Finger technique","ru":"Техника пальцев"}}'::jsonb),
  ('exercise-shelf/jazz', '{"title":{"en":"Jazz vocabulary","ru":"Джазовый словарь"}}'::jsonb, '{"id":"exercise-shelf/jazz","of":"exercise-shelf","order":2,"name":{"en":"Jazz vocabulary","ru":"Джазовый словарь"}}'::jsonb),
  ('exercise-group/scales', '{"title":{"en":"Scales","ru":"Гаммы"}}'::jsonb, '{"id":"exercise-group/scales","of":"exercise-group","order":1,"name":{"en":"Scales","ru":"Гаммы"}}'::jsonb),
  ('exercise-group/arpeggios', '{"title":{"en":"Arpeggios","ru":"Арпеджио"}}'::jsonb, '{"id":"exercise-group/arpeggios","of":"exercise-group","order":2,"name":{"en":"Arpeggios","ru":"Арпеджио"}}'::jsonb),
  ('exercise-group/barryHarris', '{"title":{"en":"Barry Harris","ru":"Барри Харрис"}}'::jsonb, '{"id":"exercise-group/barryHarris","of":"exercise-group","order":3,"name":{"en":"Barry Harris","ru":"Барри Харрис"},"shelf":"jazz"}'::jsonb),
  ('exercise-group/jonny', '{"title":{"en":"Piano With Jonny","ru":"Piano With Jonny"}}'::jsonb, '{"id":"exercise-group/jonny","of":"exercise-group","order":4,"name":{"en":"Piano With Jonny","ru":"Piano With Jonny"},"shelf":"jazz"}'::jsonb),
  ('exercise-group/virtuoso', '{"title":{"en":"The Virtuoso Pianist","ru":"Пианист-виртуоз"}}'::jsonb, '{"id":"exercise-group/virtuoso","of":"exercise-group","order":5,"name":{"en":"The Virtuoso Pianist","ru":"Пианист-виртуоз"},"shelf":"technique"}'::jsonb),
  ('exercise-group/fiveFinger', '{"title":{"en":"Five-finger position","ru":"Позиция пяти пальцев"}}'::jsonb, '{"id":"exercise-group/fiveFinger","of":"exercise-group","order":6,"name":{"en":"Five-finger position","ru":"Позиция пяти пальцев"},"shelf":"technique"}'::jsonb),
  ('rh-figure-group/chords', '{"title":{"en":"Chords","ru":"Аккорды"}}'::jsonb, '{"id":"rh-figure-group/chords","of":"rh-figure-group","order":1,"name":{"en":"Chords","ru":"Аккорды"}}'::jsonb),
  ('rh-figure-group/broken', '{"title":{"en":"Broken chords","ru":"Ломаные аккорды"}}'::jsonb, '{"id":"rh-figure-group/broken","of":"rh-figure-group","order":2,"name":{"en":"Broken chords","ru":"Ломаные аккорды"}}'::jsonb),
  ('rh-figure-group/moving', '{"title":{"en":"Moving voices","ru":"Движение голосов"}}'::jsonb, '{"id":"rh-figure-group/moving","of":"rh-figure-group","order":3,"name":{"en":"Moving voices","ru":"Движение голосов"}}'::jsonb),
  ('rh-figure-group/tune', '{"title":{"en":"With the melody","ru":"С мелодией"}}'::jsonb, '{"id":"rh-figure-group/tune","of":"rh-figure-group","order":4,"name":{"en":"With the melody","ru":"С мелодией"}}'::jsonb),
  ('rh-figure-group/styles', '{"title":{"en":"Styles","ru":"Стили"}}'::jsonb, '{"id":"rh-figure-group/styles","of":"rh-figure-group","order":5,"name":{"en":"Styles","ru":"Стили"}}'::jsonb),
  ('lh-figure-group/held', '{"title":{"en":"Held","ru":"Выдержанные"}}'::jsonb, '{"id":"lh-figure-group/held","of":"lh-figure-group","order":1,"name":{"en":"Held","ru":"Выдержанные"}}'::jsonb),
  ('lh-figure-group/octaves', '{"title":{"en":"Octaves","ru":"Октавы"}}'::jsonb, '{"id":"lh-figure-group/octaves","of":"lh-figure-group","order":2,"name":{"en":"Octaves","ru":"Октавы"}}'::jsonb),
  ('lh-figure-group/arpeggios', '{"title":{"en":"Arpeggios","ru":"Арпеджио"}}'::jsonb, '{"id":"lh-figure-group/arpeggios","of":"lh-figure-group","order":3,"name":{"en":"Arpeggios","ru":"Арпеджио"}}'::jsonb),
  ('lh-figure-group/lines', '{"title":{"en":"Bass lines","ru":"Басовые линии"}}'::jsonb, '{"id":"lh-figure-group/lines","of":"lh-figure-group","order":4,"name":{"en":"Bass lines","ru":"Басовые линии"}}'::jsonb),
  ('lh-figure-group/styles', '{"title":{"en":"Styles","ru":"Стили"}}'::jsonb, '{"id":"lh-figure-group/styles","of":"lh-figure-group","order":5,"name":{"en":"Styles","ru":"Стили"}}'::jsonb)
) as v(id, meta, body)
on conflict (kind, id) do nothing;
