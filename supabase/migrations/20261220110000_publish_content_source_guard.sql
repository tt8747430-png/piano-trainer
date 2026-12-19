drop function if exists public.publish_content(text, text, text, text);

create or replace function public.publish_content(
  p_kind text,
  p_id text,
  p_version text,
  p_from_version text default null,
  p_source_rev integer default null
)
returns void
language plpgsql
security definer
set search_path to ''
as $function$
declare
  v_body jsonb;
  v_meta jsonb;
  v_rev integer;
begin
  if not (select public.is_content_editor()) then
    raise exception 'editors only' using errcode = '42501';
  end if;
  if p_kind in ('lesson', 'course') then
    select rev into v_rev from public.content_sources where kind = p_kind and id = p_id;
    if v_rev is null or p_source_rev is distinct from v_rev then
      raise exception 'source-stale' using errcode = 'P0001',
        detail = 'A lesson or course publishes only through its current text source.';
    end if;
  end if;
  if p_from_version is null then
    select body, meta into v_body, v_meta from public.content_drafts where kind = p_kind and id = p_id;
  else
    select body, meta into v_body, v_meta from public.content_versions
      where kind = p_kind and id = p_id and version = p_from_version;
  end if;
  if v_body is null then
    raise exception 'nothing to publish' using errcode = 'P0002';
  end if;
  update public.content_items
    set body = v_body, meta = v_meta, version = p_version, status = 'published'
    where kind = p_kind and id = p_id;
  if not found then
    raise exception 'no such item' using errcode = 'P0002';
  end if;
end;
$function$;

revoke execute on function public.publish_content(text, text, text, text, integer) from public, anon;
grant execute on function public.publish_content(text, text, text, text, integer) to authenticated;
