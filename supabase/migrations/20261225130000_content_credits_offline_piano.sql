-- The Russian credit read as if the samples had no network; it now says they are for playing offline.
update public.content_items
set body = jsonb_set(
  body,
  '{credits}',
  (
    select jsonb_agg(
      case
        when credit->>'name' = 'Splendid Grand Piano' then jsonb_set(credit, '{for,ru}', '"Сэмплы фортепиано для игры без сети"'::jsonb)
        else credit
      end
      order by place
    )
    from jsonb_array_elements(body->'credits') with ordinality as credits(credit, place)
  )
)
where kind = 'document' and id = 'credits';

update public.content_items set version = left(md5(body::text), 16) where kind = 'document' and id = 'credits';
