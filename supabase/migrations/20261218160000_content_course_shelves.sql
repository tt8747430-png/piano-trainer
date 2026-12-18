update private.content_schemas
set schema = jsonb_set(schema, '{properties,shelf}', '{"type":"string","pattern":"\\S"}'::jsonb)
where kind = 'course';

update private.content_schemas
set schema = jsonb_set(schema, '{properties,of,enum}', '["progression-style","style-family","exercise-shelf","exercise-group","rh-figure-group","lh-figure-group","course-shelf"]'::jsonb)
where kind = 'group';

insert into public.content_items (kind, id, version, status, meta, body)
select 'group', v.id, left(md5(v.body::text), 16), 'published', v.meta, v.body
from (values
  ('course-shelf/beginner', '{"title": {"en": "Beginner", "ru": "Для начинающих"}}'::jsonb, '{"id": "course-shelf/beginner", "of": "course-shelf", "order": 1, "name": {"en": "Beginner", "ru": "Для начинающих"}, "paint": "grass"}'::jsonb),
  ('course-shelf/intermediate', '{"title": {"en": "Intermediate", "ru": "Средний уровень"}}'::jsonb, '{"id": "course-shelf/intermediate", "of": "course-shelf", "order": 2, "name": {"en": "Intermediate", "ru": "Средний уровень"}, "paint": "sky"}'::jsonb),
  ('course-shelf/technique', '{"title": {"en": "Technique and exercises", "ru": "Техника и упражнения"}}'::jsonb, '{"id": "course-shelf/technique", "of": "course-shelf", "order": 3, "name": {"en": "Technique and exercises", "ru": "Техника и упражнения"}, "paint": "sand"}'::jsonb),
  ('course-shelf/chords', '{"title": {"en": "Chords and improvisation", "ru": "Аккорды и импровизация"}}'::jsonb, '{"id": "course-shelf/chords", "of": "course-shelf", "order": 4, "name": {"en": "Chords and improvisation", "ru": "Аккорды и импровизация"}, "paint": "yellow"}'::jsonb),
  ('course-shelf/method-books', '{"title": {"en": "Method books", "ru": "Методики"}}'::jsonb, '{"id": "course-shelf/method-books", "of": "course-shelf", "order": 5, "name": {"en": "Method books", "ru": "Методики"}, "paint": "lilac"}'::jsonb)
) as v(id, meta, body)
on conflict (kind, id) do nothing;
