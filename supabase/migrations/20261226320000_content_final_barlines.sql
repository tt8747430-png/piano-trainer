-- Every published song that ended at a plain barline closes with a final barline, as a printed score does.
-- The rows change only at the version they were read at; private.content_rollback (batch 'final-barlines') keeps them
-- as they were.

create temporary table closing (id text, version text) on commit drop;
insert into closing values
  ('amazing', 'bf147034d1a629d3'),
  ('angely', '2d4c89e3142ffa4e'),
  ('au-clair', 'fffbfab93dfafa16'),
  ('auld-lang-syne', '3e186e7f80d6980d'),
  ('aura-lee', '70a6d0045fe7c1fe'),
  ('brahms-lullaby', '483de08ece690109'),
  ('brat', '11d13bcf00fd84e5'),
  ('buri', '9c33fc4fdf65b517'),
  ('bwv-anh-117a', '8f83083c64b7bead'),
  ('bwv-anh-117b', 'eb1c9c1edef7eeec'),
  ('bwv-anh-118', '56bb9b91eeda8657'),
  ('bwv-anh-119', 'be266ad99b531bb7'),
  ('bwv-anh-120', '2eaf42e7902e67f6'),
  ('bwv-anh-121', 'e6ddf41543d49e5d'),
  ('bz1', '9db89716a8d2a363'),
  ('bz10', '5a633b5a8c62f8da'),
  ('bz12', '0cb2020ed1b975e1'),
  ('bz13', '4870549e6dc2f452'),
  ('bz15', 'c2e54ba400ed6ce2'),
  ('bz16', 'ec5354326f0f6f80'),
  ('bz17', '7da0f4c0d8890095'),
  ('bz18', '1d28d75fe8f25f6f'),
  ('bz2', 'b82f5f5672ba0b0a'),
  ('bz3', '7fb0e50f13bdea49'),
  ('bz5', '978cb59c1904022b'),
  ('bz6', '7f04ddf05d284105'),
  ('bz8', '7364d90fa75cef07'),
  ('came', '57faad7b788cbe0f'),
  ('derznovenie', 'a0418b436cec3b3c'),
  ('dveri', '33a0078d40fd2496'),
  ('face', 'b107b10caadafd4d'),
  ('fellow', 'c4aa6944d53e9a42'),
  ('frere-jacques', '16b673f15f2bd91e'),
  ('friend', 'd270a2e09dae90a0'),
  ('glory', '01e5c6b7cd72508b'),
  ('greensleeves', '75d6a6a11f8240fb'),
  ('heaven', 'bf3766eb664e0411'),
  ('hgta', 'f0ae6b5c466b056a'),
  ('hot-cross-buns', 'a454de97c3865e8f'),
  ('house', 'e1d19d450d4198e4'),
  ('house-rising-sun', '53be70b99e15f1be'),
  ('idti', 'a71b2b2281538b7c'),
  ('jingle-bells', '89660bb0f8294e93'),
  ('kryl', '62524296ba5a3be4'),
  ('ktoya', 'c838c42486f099ac'),
  ('kumbaya', 'a9be02fe11d82a9e'),
  ('legenda', '358a7a9b83d345ef'),
  ('letom', '862b3d30a1ee481b'),
  ('lift', '74ad740b4bae41f7'),
  ('lightly-row', '8c605cf444675a54'),
  ('london-bridge', '84a42dc97d1d81dc'),
  ('mary-lamb', '92d6b3ab64c0ef5c'),
  ('mercy', 'efde1745dddfc1f4'),
  ('metel', '96d1dcb98da81cdb'),
  ('michael-row', '0f03b73fea6cf5f8'),
  ('milost', '7becd1d779798329'),
  ('minuet-g', 'a5791bb05b0e10ff'),
  ('molitva', '3dac63b88fe86bad'),
  ('nebesa', '80ecd90b3efd5eb0'),
  ('nojs', '48d8370b701fa29e'),
  ('nuzhdayus', '471fb64956f79ca6'),
  ('ode', 'e8bd8c8048b3811d'),
  ('oh-susanna', '4d05b9e252dfbff8'),
  ('olen', 'bac9ad6471e36508'),
  ('otche', '56d025f114097b83'),
  ('otchizna', '04ffb2f9673514c3'),
  ('posmotri', '869785be34c135d0'),
  ('posylaet', 'b1232bb894c76a0b'),
  ('potoki', '58521c86035e405a'),
  ('prosti', 'f85ff34264051d1c'),
  ('prostil', 'dc4576e927d3e6e4'),
  ('red-river-valley', '83b702e41c5b7300'),
  ('saints', 'e637716134ad9d4b'),
  ('scarborough-fair', 'f1b946bee8301770'),
  ('shenandoah', 'f00dec48e7761804'),
  ('silent', '65e77561b9879ed3'),
  ('skala', 'd2653edce77c7112'),
  ('soon', '7c8e8795d31a8957'),
  ('swing-low', 'b5b353d891d77ae3'),
  ('together', '1c7eacdab9a443c3'),
  ('twinkle', '765c496adb0aed48'),
  ('vboge', '12f215464f87c7ab'),
  ('vselennaya', 'de078783821fee41'),
  ('vyshina', 'eaa2387bd18989b6'),
  ('wafriend', '614c1cf402afff76'),
  ('wander', '212b3c830c098ff2'),
  ('wonder', '5d37f1a7c58bbda7'),
  ('wonderful', '1d74d4d14d797820'),
  ('yankee-doodle', '740360e1af930bb6'),
  ('zemlya', '4df20de4b02d4a53');

do $$
begin
  if exists (select from closing left join public.content_items as item on item.kind = 'piece' and item.id = closing.id
      where item.version is distinct from closing.version) then
    raise exception 'a song changed since it was read';
  end if;
end
$$;

insert into private.content_rollback (batch, kind, id, existed, item)
select 'final-barlines', item.kind, item.id, true, to_jsonb(item)
from public.content_items as item
join closing on item.kind = 'piece' and item.id = closing.id
on conflict (batch, kind, id) do nothing;

update public.content_items as item
set body = jsonb_set(item.body, '{flows,0,music,lines,-1}',
  to_jsonb(rtrim(item.body #>> '{flows,0,music,lines,-1}') || ' |.'), false)
from closing
where item.kind = 'piece' and item.id = closing.id;

update public.content_items as item
set version = left(md5(item.body::text), 16)
from closing
where item.kind = 'piece' and item.id = closing.id;
