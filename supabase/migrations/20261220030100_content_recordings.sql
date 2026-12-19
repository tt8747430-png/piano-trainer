-- Several recordings per song, each synced to the score by bar (T10, Flat's model): a song's one `recording`
-- `{ file, start, tempo, tuning? }` becomes `recordings: [{ id: 'r1', file, sync, tuning? }]` with
-- `defaultRecording: 'r1'`. `sync` holds points `{ bar, beat?, at }`; between two points the recording's time is
-- linear, before the first it keeps the song's tempo, after the last the pace of the last two. So the old start and
-- tempo become a point on bar 1 at `start`, and, when the recording's tempo is not the song's, a second point one
-- beat later at `start + 60 / tempo`: the same timing as before, exactly. The one catalog song with a recording is
-- `romashki` (start 3.26, tempo 73 against the song's 72). The row is kept in private.content_rollback under the
-- batch 't10-recordings' first; it only moves when it is still the version it was converted from, and the migration
-- stops if any piece still holds a `recording`. Run after 20261220030000 (the schema that takes `recordings`).

insert into private.content_rollback (batch, kind, id, existed, item)
select 't10-recordings', kind, id, true, to_jsonb(content_items)
from public.content_items
where kind = 'piece' and id = 'romashki'
on conflict (batch, kind, id) do nothing;

update public.content_items
set body = (body - 'recording') || jsonb_build_object(
      'recordings', jsonb_build_array(
        jsonb_strip_nulls(jsonb_build_object(
          'id', 'r1',
          'file', body->'recording'->'file',
          'tuning', body->'recording'->'tuning',
          'sync', case
            when (body->'recording'->>'tempo')::numeric = (body->>'tempo')::numeric then
              jsonb_build_array(jsonb_build_object('bar', 1, 'at', body->'recording'->'start'))
            else
              jsonb_build_array(
                jsonb_build_object('bar', 1, 'at', body->'recording'->'start'),
                jsonb_build_object(
                  'bar', 1,
                  'beat', 1,
                  'at', (body->'recording'->>'start')::numeric + 60 / (body->'recording'->>'tempo')::numeric
                )
              )
          end
        ))
      ),
      'defaultRecording', 'r1'
    )
where kind = 'piece' and id = 'romashki' and version = '22a590321853c9a2' and body ? 'recording';

update public.content_items
set version = left(md5(body::text), 16)
where kind = 'piece' and id = 'romashki' and body ? 'recordings' and not body ? 'recording';

do $$
declare
  left_over text;
begin
  select string_agg(id, ', ' order by id) into left_over
  from public.content_items
  where kind = 'piece' and body ? 'recording';
  if left_over is not null then
    raise exception 'songs still holding one recording by start and tempo: %', left_over;
  end if;
end
$$;
