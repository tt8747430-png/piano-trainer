-- Exercises, figures and patterns say "eighths" and "sixteenths", as the rest of the app does, not "8ths" and "16ths".
-- The rows change only at the version they were read at; private.content_rollback (batch 'eighths') keeps them as they
-- were.

create temporary table spelled (kind text, id text, version text) on commit drop;
insert into spelled values
  ('exercise', 'rapid-switch', '07ee95d20246b14b'),
  ('exercise', 'sixth-diminished', '425841500c648147'),
  ('exercise', 'two-five-one-scale', '1e897a8b6d51bafe'),
  ('figure', 'lh-rock', '886f77bd71ed6c92'),
  ('figure', 'rh-g3', '051e62721a39b7b3'),
  ('figure', 'rh-g4', '05ed1d2370b8a47c'),
  ('figure', 'rh-r3', '30beeed08668f033'),
  ('figure', 'rh-rock', 'b43c820d3e9683be'),
  ('pattern', 'g3', 'c9bbd874da24f9c3'),
  ('pattern', 'M2', '1810c6e608e4b0b5'),
  ('pattern', 'M4', 'e466a4b8c418c07b'),
  ('pattern', 'oct', '0679b4fdd8d7e9ba'),
  ('pattern', 'octs', '8742de126243e31f'),
  ('pattern', 'pop8', 'ccc7e3a2c17f7599'),
  ('pattern', 'r3', 'fa8aa70185640900'),
  ('pattern', 'rock', 'e4df0d3787416e2c'),
  ('pattern', 's6d', '0be8ac40867cde4b'),
  ('pattern', 's6u', '8daf19fa3174f93f'),
  ('pattern', 't2', 'd8760e9d272811fc'),
  ('pattern', 't3', 'abcdf7f2cc35c9e3'),
  ('pattern', 't4', 'bd38f756fd329819');

do $$
begin
  if exists (select from spelled left join public.content_items as item using (kind, id)
      where item.version is distinct from spelled.version) then
    raise exception 'a text changed since it was read';
  end if;
end
$$;

insert into private.content_rollback (batch, kind, id, existed, item)
select 'eighths', item.kind, item.id, true, to_jsonb(item)
from public.content_items as item
join spelled using (kind, id)
on conflict (batch, kind, id) do nothing;

update public.content_items as item
set body = regexp_replace(regexp_replace(item.body::text, '\m8ths\M', 'eighths', 'g'), '\m16ths\M', 'sixteenths', 'g')::jsonb
from spelled
where spelled.kind = item.kind and spelled.id = item.id;

update public.content_items as item
set version = left(md5(item.body::text), 16)
from spelled
where spelled.kind = item.kind and spelled.id = item.id;
