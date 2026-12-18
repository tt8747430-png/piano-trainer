-- The learner's songs and patterns took per-kind ids (`my-3` became `song-3` and, for a pattern,
-- `pattern-3`), so what they published is found again under the new ids: a published song's
-- `source_id` is its song id, a published pattern's is `pattern/` and its pattern id. Ships with the
-- client that carries the saves forward to the new ids.

update public.public_items
set source_id = 'song-' || substring(source_id from '^my-([1-9][0-9]*)$')
where kind = 'song' and source_id ~ '^my-[1-9][0-9]*$';

update public.public_items
set source_id = 'pattern/pattern-' || substring(source_id from '^pattern/my-([1-9][0-9]*)$')
where kind = 'pattern' and source_id ~ '^pattern/my-[1-9][0-9]*$';
