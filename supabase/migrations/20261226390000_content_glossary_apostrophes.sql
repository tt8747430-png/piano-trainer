-- The glossary’s apostrophes as the rest of the app sets them.

create temporary table reworded (path text[], was text, now text) on commit drop;
insert into reworded values
  ('{sections,20,text,en}', $t$A note's place in the scale, counted from the tonic: 1 to 7, or I to VII for the chord built on it.$t$, $t$A note’s place in the scale, counted from the tonic: 1 to 7, or I to VII for the chord built on it.$t$),
  ('{sections,33,text,en}', $t$The treble and bass staves joined by a brace: the piano's two-staff system.$t$, $t$The treble and bass staves joined by a brace: the piano’s two-staff system.$t$),
  ('{sections,75,text,en}', $t$Two numbers after the key: beats in a bar over the beat's length. 3/4 is three quarter notes.$t$, $t$Two numbers after the key: beats in a bar over the beat’s length. 3/4 is three quarter notes.$t$),
  ('{sections,84,text,en}', $t$How a chord's notes are spread over the keyboard: which on top, which doubled, which left out.$t$, $t$How a chord’s notes are spread over the keyboard: which on top, which doubled, which left out.$t$);

do $$
declare
  edit record;
begin
  if exists (select from reworded left join public.content_items as item on item.kind = 'document' and item.id = 'glossary'
      where item.body #>> reworded.path is distinct from reworded.was) then
    raise exception 'a text changed since it was read';
  end if;
  for edit in select * from reworded loop
    update public.content_items set body = jsonb_set(body, edit.path, to_jsonb(edit.now), false)
    where kind = 'document' and id = 'glossary';
  end loop;
  update public.content_items set version = left(md5(body::text), 16) where kind = 'document' and id = 'glossary';
end
$$;
