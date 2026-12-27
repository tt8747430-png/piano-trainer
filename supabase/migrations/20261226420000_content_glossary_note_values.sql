-- The glossary gains note values, the repeat sign, rubato and swing, and names the dynamics in full.

do $$
declare
  place text[];
begin
  select array['sections', (entry.at - 1)::text, 'text'] into place
  from public.content_items as item, jsonb_array_elements(item.body -> 'sections') with ordinality as entry (section, at)
  where item.kind = 'document' and item.id = 'glossary' and entry.section ->> 'id' = 'dynamics';
  if (select body #> place from public.content_items where kind = 'document' and id = 'glossary')
      is distinct from $t${"en": "How loud or soft to play, from pp (very soft) to ff (very loud).", "ru": "Громкость исполнения — от pp (очень тихо) до ff (очень громко)."}$t$::jsonb then
    raise exception 'the dynamics entry changed since it was read';
  end if;
  if exists (select from public.content_items as item, jsonb_array_elements(item.body -> 'sections') as section
      where item.kind = 'document' and item.id = 'glossary'
        and section ->> 'id' in ('note-value', 'repeat-sign', 'rubato', 'swing')) then
    raise exception 'a new entry is already there';
  end if;
  update public.content_items
  set body = jsonb_set(jsonb_set(body, place, $t${"en": "How loud or soft to play: pp (pianissimo, very soft), p (piano, soft), mp and mf (mezzo, moderately), f (forte, loud), ff (fortissimo, very loud).", "ru": "Громкость исполнения: pp (пианиссимо, очень тихо), p (пиано, тихо), mp и mf (меццо, умеренно), f (форте, громко), ff (фортиссимо, очень громко)."}$t$::jsonb, false), '{sections}',
    (jsonb_set(body, place, $t${"en": "How loud or soft to play: pp (pianissimo, very soft), p (piano, soft), mp and mf (mezzo, moderately), f (forte, loud), ff (fortissimo, very loud).", "ru": "Громкость исполнения: pp (пианиссимо, очень тихо), p (пиано, тихо), mp и mf (меццо, умеренно), f (форте, громко), ff (фортиссимо, очень громко)."}$t$::jsonb, false) -> 'sections') || $t$[{"id": "note-value", "heading": {"en": "Note value", "ru": "Длительность"}, "text": {"en": "How long a note lasts: whole, half, quarter, eighth, sixteenth, each half as long as the one before. In British names: semibreve, minim, crotchet, quaver, semiquaver.", "ru": "Сколько звучит нота: целая, половинная, четверть, восьмая, шестнадцатая — каждая вдвое короче предыдущей."}}, {"id": "repeat-sign", "heading": {"en": "Repeat sign", "ru": "Знак репризы"}, "text": {"en": "Two dots beside a double bar line: play the passage between the signs again, or from the start if there is only one.", "ru": "Две точки у двойной тактовой черты: повторить музыку между знаками, а если знак один — с начала."}}, {"id": "rubato", "heading": {"en": "Rubato", "ru": "Рубато"}, "text": {"en": "Freedom in the tempo: some notes linger, others hurry on, for expression.", "ru": "Свобода темпа: одни ноты чуть задерживают, другие ускоряют ради выразительности."}}, {"id": "swing", "heading": {"en": "Swing", "ru": "Свинг"}, "text": {"en": "Pairs of eighth notes played long–short instead of evenly, as in jazz.", "ru": "Пары восьмых играются неровно, длинная и короткая, как в джазе."}}]$t$::jsonb)
  where kind = 'document' and id = 'glossary';
  update public.content_items set version = left(md5(body::text), 16) where kind = 'document' and id = 'glossary';
end
$$;
