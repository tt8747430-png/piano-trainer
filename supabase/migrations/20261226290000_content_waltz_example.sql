-- Bass and chords: the waltz was written as six 4/4 bars, one a beat. Each move is now shown once, the bass on 1 and the
-- chord on 2 and 3, and Amazing Grace plays them as a real 3/4 accompaniment.

do $$
begin
  if not exists (select from public.content_items as item join public.content_sources as source using (kind, id)
      where item.kind = 'lesson' and item.id = 'bass-and-chords' and item.version = '9aca89574514f469'
        and position($t${% voicing symbol="C" caption="2" hands="| E4 G4 C5" /%}
{% voicing symbol="C" caption="3" hands="| E4 G4 C5" /%}
{% voicing symbol="G7" caption="1" hands="G2 |" /%}
{% voicing symbol="G7" caption="2" hands="| D4 F4 B4" /%}
{% voicing symbol="G7" caption="3" hands="| D4 F4 B4" /%}
{% /voicings %}
$t$ in source.source_md) > 0) then
    raise exception 'the lesson changed since it was read';
  end if;
end
$$;

insert into private.content_rollback (batch, kind, id, existed, item)
select 'waltz-example', kind, id, true, to_jsonb(content_items)
from public.content_items where kind = 'lesson' and id = 'bass-and-chords'
on conflict (batch, kind, id) do nothing;

update public.content_items set body = jsonb_set(body, '{sections,4,blocks}', $t$[{"kind": "text", "lead": {"en": "Oom-pah:", "ru": "Бас — аккорд:"}, "text": {"en": "the hands take turns instead of playing together. In a waltz, count 1 2 3: the bass on 1, the chord on 2 and 3.", "ru": "руки играют по очереди, а не вместе. В вальсе считайте «раз, два, три»: бас на раз, аккорд на два и три."}}, {"kind": "voicings", "voicings": [{"caption": "1", "hands": "C3 |", "symbol": "C"}, {"caption": "2–3", "hands": "| E4 G4 C5", "symbol": "C"}, {"caption": "1", "hands": "G2 |", "symbol": "G7"}, {"caption": "2–3", "hands": "| D4 F4 B4", "symbol": "G7"}]}, {"kind": "pattern", "pattern": "r2", "piece": "amazing"}]$t$::jsonb)
where kind = 'lesson' and id = 'bass-and-chords';
update public.content_items set version = left(md5(body::text), 16)
where kind = 'lesson' and id = 'bass-and-chords';

update public.content_sources set source_md = replace(source_md, $t${% voicing symbol="C" caption="2" hands="| E4 G4 C5" /%}
{% voicing symbol="C" caption="3" hands="| E4 G4 C5" /%}
{% voicing symbol="G7" caption="1" hands="G2 |" /%}
{% voicing symbol="G7" caption="2" hands="| D4 F4 B4" /%}
{% voicing symbol="G7" caption="3" hands="| D4 F4 B4" /%}
{% /voicings %}
$t$, $t${% voicing symbol="C" caption="2–3" hands="| E4 G4 C5" /%}
{% voicing symbol="G7" caption="1" hands="G2 |" /%}
{% voicing symbol="G7" caption="2–3" hands="| D4 F4 B4" /%}
{% /voicings %}

{% pattern pattern="r2" piece="amazing" /%}
$t$), rev = rev + 1
where kind = 'lesson' and id = 'bass-and-chords';
update public.content_catalogs as catalog set source_rev = source.rev
from public.content_sources as source
where source.kind = catalog.kind and source.id = catalog.id and source.kind = 'lesson' and source.id = 'bass-and-chords'
  and catalog.source_rev = source.rev - 1;
