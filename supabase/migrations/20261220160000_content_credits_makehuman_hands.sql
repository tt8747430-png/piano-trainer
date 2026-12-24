-- The 3D piano's hands are now built from MakeHuman's base mesh (CC0), not the WebXR generic hand (MIT).
update public.content_items
set body = jsonb_set(
  body,
  '{credits}',
  (
    select jsonb_agg(
      case
        when credit->>'name' = 'WebXR generic hand' then
          '{"name": "MakeHuman", "by": "MakeHuman Team", "for": {"en": "The hands at the keys", "ru": "Руки на клавишах"}, "licence": {"en": "CC0", "ru": "CC0"}}'::jsonb
        else credit
      end
      order by place
    )
    from jsonb_array_elements(body->'credits') with ordinality as credits(credit, place)
  )
)
where kind = 'document' and id = 'credits';

update public.content_items set version = left(md5(body::text), 16) where kind = 'document' and id = 'credits';
