-- The first bars of a public song's right hand, so a list can draw its opening without reading the whole song.
alter table public.public_items
  add column opening_hand text generated always as (left(body -> 'hands' ->> 'rh', 600)) stored;
