-- A song saved in movements keeps its music under flows; the older shape stays readable.
alter table public.public_items
  alter column opening_hand set expression as (
    left(
      coalesce(
        body #>> '{flows,0,music,hands,rh}',
        case
          when body #>> '{flows,0,music,staves,0,clef}' is null
            or body #>> '{flows,0,music,staves,0,notes}' like 'clef:%'
            then body #>> '{flows,0,music,staves,0,notes}'
          else 'clef:' || (body #>> '{flows,0,music,staves,0,clef}') || ' '
            || (body #>> '{flows,0,music,staves,0,notes}')
        end,
        body -> 'hands' ->> 'rh'
      ),
      600
    )
  );
