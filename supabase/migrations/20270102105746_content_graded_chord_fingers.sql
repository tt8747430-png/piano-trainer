-- Fingers written after a chord were given to its notes from the bottom up, so 40 chords in 16 graded pieces had the thumb
-- and the little finger changed round, or a single finger on the wrong end. Only the fingers move; no note changes.
-- The rows change only at the version they were read at; private.content_rollback (batch 'graded-chord-fingers') keeps them as
-- they were.

do $$
declare
  ids constant text[] := array['burgmuller-100-11', 'burgmuller-100-12', 'burgmuller-100-13', 'burgmuller-100-15', 'burgmuller-100-16', 'burgmuller-100-17', 'burgmuller-100-2', 'burgmuller-100-4', 'burgmuller-100-5', 'burgmuller-100-6', 'burgmuller-100-8', 'czerny-821-13', 'czerny-821-14', 'czerny-821-18', 'czerny-821-19', 'czerny-840-7'];
  chord record;
  bars text[];
begin
  if (select count(*) from public.content_items where kind = 'piece' and (id, version) in (
    ('burgmuller-100-11', '56bcbdab57df6850'),
    ('burgmuller-100-12', '3122debeb9e3cbfe'),
    ('burgmuller-100-13', '82af1cc24695618a'),
    ('burgmuller-100-15', 'f581a26af9d40c62'),
    ('burgmuller-100-16', 'aeaa480b92ce3f2e'),
    ('burgmuller-100-17', '485c5e9e05a74571'),
    ('burgmuller-100-2', '3c718e14b7461d36'),
    ('burgmuller-100-4', '6585962e1954bc38'),
    ('burgmuller-100-5', '2622e79745c1a20b'),
    ('burgmuller-100-6', '37a38b5d52fe88c5'),
    ('burgmuller-100-8', '9873ef0cf42efbbb'),
    ('czerny-821-13', '151b3496d6f58950'),
    ('czerny-821-14', '2b59065fe857dca3'),
    ('czerny-821-18', 'd47f4b222b9cc11a'),
    ('czerny-821-19', 'bfb66cf675dffef2'),
    ('czerny-840-7', 'eec74845ed92e49f')
  )) <> 16 then
    raise exception 'a piece changed since it was read';
  end if;

  insert into private.content_rollback (batch, kind, id, existed, item)
  select 'graded-chord-fingers', kind, id, true, to_jsonb(content_items)
  from public.content_items
  where kind = 'piece' and id = any (ids);

  for chord in
    select * from (values
      ('burgmuller-100-11', 'lh', 9, 'C4^1+F4+A4', 'C4+F4+A4^1'),
      ('burgmuller-100-11', 'lh', 9, 'C4^1+F4+Ab4', 'C4+F4+Ab4^1'),
      ('burgmuller-100-11', 'rh', 17, 'F5^5+A5', 'F5+A5^5'),
      ('burgmuller-100-12', 'lh', 15, 'A3^2+C4^4', 'A3^4+C4^2'),
      ('burgmuller-100-12', 'lh', 35, 'A3^2+C4^4', 'A3^4+C4^2'),
      ('burgmuller-100-12', 'lh', 37, 'D4^1+F4^2', 'D4^2+F4^1'),
      ('burgmuller-100-12', 'lh', 38, 'C4^1+E4^3', 'C4^3+E4^1'),
      ('burgmuller-100-12', 'lh', 39, 'A3^3+C4^5', 'A3^5+C4^3'),
      ('burgmuller-100-12', 'lh', 39, 'D4^1+F4^2', 'D4^2+F4^1'),
      ('burgmuller-100-12', 'lh', 40, 'C4^1+E4^3', 'C4^3+E4^1'),
      ('burgmuller-100-13', 'lh', 13, 'B3^1+E4^4', 'B3^4+E4^1'),
      ('burgmuller-100-13', 'lh', 14, 'B3^3+D#4^5', 'B3^5+D#4^3'),
      ('burgmuller-100-13', 'lh', 15, 'E4^3+G4^5', 'E4^5+G4^3'),
      ('burgmuller-100-15', 'lh', 20, 'Eb3^1+G3^2', 'Eb3^2+G3^1'),
      ('burgmuller-100-15', 'lh', 76, 'Eb3^1+G3^2', 'Eb3^2+G3^1'),
      ('burgmuller-100-16', 'lh', 10, 'F#4^1+A4^3', 'F#4^3+A4^1'),
      ('burgmuller-100-16', 'lh', 11, 'G4^2+Bb4^4', 'G4^4+Bb4^2'),
      ('burgmuller-100-16', 'lh', 12, 'A4^1+C5^3', 'A4^3+C5^1'),
      ('burgmuller-100-16', 'lh', 13, 'Bb4^1+D5^2', 'Bb4^2+D5^1'),
      ('burgmuller-100-17', 'lh', 12, 'G3^1+C4^2+E4^5', 'G3^5+C4^2+E4^1'),
      ('burgmuller-100-17', 'rh', 3, 'F4^3+A4^1', 'F4^1+A4^3'),
      ('burgmuller-100-2', 'lh', 7, 'G3^1+C4^3+E4^5', 'G3^5+C4^3+E4^1'),
      ('burgmuller-100-4', 'lh', 15, 'B3^3+D4^5', 'B3^5+D4^3'),
      ('burgmuller-100-4', 'lh', 15, 'G3^3+B3^5', 'G3^5+B3^3'),
      ('burgmuller-100-4', 'lh', 17, 'B3^3+D4^5', 'B3^5+D4^3'),
      ('burgmuller-100-4', 'lh', 17, 'G3^3+B3^5', 'G3^5+B3^3'),
      ('burgmuller-100-4', 'lh', 18, 'B3^1+D4^3', 'B3^3+D4^1'),
      ('burgmuller-100-4', 'rh', 2, 'D5^3+F5^3', 'D5^3+F5^5'),
      ('burgmuller-100-5', 'lh', 4, 'F3^1+A3+C#4', 'F3+A3+C#4^1'),
      ('burgmuller-100-6', 'lh', 7, 'G3^1+D4^5', 'G3^5+D4^1'),
      ('burgmuller-100-6', 'lh', 11, 'G3^1+B3^2', 'G3^2+B3^1'),
      ('burgmuller-100-8', 'rh', 12, 'G4^3+C5', 'G4+C5^3'),
      ('czerny-821-13', 'rh', 7, 'Eb4^4+F4+A4', 'Eb4+F4+A4^4'),
      ('czerny-821-14', 'lh', 9, 'D3^1+F3^3+Bb3^5', 'D3^5+F3^3+Bb3^1'),
      ('czerny-821-14', 'lh', 12, 'Eb3^1+G3^3+C4^5', 'Eb3^5+G3^3+C4^1'),
      ('czerny-821-14', 'lh', 13, 'F3^1+Bb3^2+D4^4', 'F3^4+Bb3^2+D4^1'),
      ('czerny-821-18', 'rh', 4, 'D5^5+F#5+A5', 'D5+F#5+A5^5'),
      ('czerny-821-18', 'rh', 7, 'C5^4+D5+F5', 'C5+D5+F5^4'),
      ('czerny-821-19', 'lh', 6, 'C#4^2+E4^4', 'C#4^4+E4^2'),
      ('czerny-840-7', 'lh', 41, 'Eb3^1+G3^2', 'Eb3^2+G3^1')
    ) as chords (id, hand, bar, written, fingered)
  loop
    select string_to_array(body #>> array['flows', '0', 'music', 'hands', chord.hand], '|') into strict bars
    from public.content_items
    where kind = 'piece' and id = chord.id;
    if strpos(bars[chord.bar], chord.written || '/') = 0 then
      raise exception 'no chord % in % bar %', chord.written, chord.id, chord.bar;
    end if;
    bars[chord.bar] := replace(bars[chord.bar], chord.written || '/', chord.fingered || '/');
    update public.content_items
    set body = jsonb_set(body, array['flows', '0', 'music', 'hands', chord.hand], to_jsonb(array_to_string(bars, '|')), false)
    where kind = 'piece' and id = chord.id;
  end loop;

  update public.content_items
  set version = left(md5(body::text), 16)
  where kind = 'piece' and id = any (ids);
end
$$;
