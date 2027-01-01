-- A publish is one step: the text source, its catalogs, the item and the draft's end stand or fall together, and only
-- the draft the editor saw is published. A version published again is the latest again.

create or replace function public.save_content_source(
  p_kind text,
  p_id text,
  p_source_md text,
  p_rev integer,
  p_catalogs jsonb
)
returns integer
language plpgsql
set search_path to ''
as $function$
declare
  v_rev integer;
begin
  if p_rev is null then
    insert into public.content_sources (kind, id, source_md, rev)
    values (p_kind, p_id, p_source_md, 1)
    on conflict (kind, id) do nothing
    returning rev into v_rev;
  else
    update public.content_sources
      set source_md = p_source_md, rev = p_rev + 1, updated_at = now()
      where kind = p_kind and id = p_id and rev = p_rev
      returning rev into v_rev;
  end if;
  if v_rev is null then
    raise exception 'source-changed' using errcode = 'PT409';
  end if;
  insert into public.content_catalogs (kind, id, lang, entries, source_rev)
  select p_kind, p_id, each.key, each.value, v_rev from jsonb_each(p_catalogs) as each
  on conflict (kind, id, lang) do update
    set entries = excluded.entries, source_rev = excluded.source_rev, updated_at = now();
  return v_rev;
end;
$function$;

revoke execute on function public.save_content_source(text, text, text, integer, jsonb) from public, anon;
grant execute on function public.save_content_source(text, text, text, integer, jsonb) to authenticated;

drop function if exists public.publish_content(text, text, text, text, integer);

create function public.publish_content(
  p_kind text,
  p_id text,
  p_version text,
  p_from_version text default null,
  p_source_rev integer default null,
  p_source_md text default null,
  p_catalogs jsonb default null,
  p_draft_at timestamptz default null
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
  if p_from_version is null then
    select body, meta into v_body, v_meta from public.content_drafts
      where kind = p_kind and id = p_id and (p_draft_at is null or updated_at = p_draft_at)
      for update;
    if v_body is null and p_draft_at is not null then
      raise exception 'draft-changed' using errcode = 'PT412';
    end if;
  else
    select body, meta into v_body, v_meta from public.content_versions
      where kind = p_kind and id = p_id and version = p_from_version;
  end if;
  if v_body is null then
    raise exception 'nothing to publish' using errcode = 'P0002';
  end if;
  if p_source_md is not null then
    perform public.save_content_source(p_kind, p_id, p_source_md, p_source_rev, coalesce(p_catalogs, '{}'::jsonb));
  elsif p_kind in ('lesson', 'course') then
    select rev into v_rev from public.content_sources where kind = p_kind and id = p_id;
    if v_rev is null or p_source_rev is distinct from v_rev then
      raise exception 'source-stale' using errcode = 'P0001',
        detail = 'A lesson or course publishes only through its current text source.';
    end if;
  end if;
  update public.content_items
    set body = v_body, meta = v_meta, version = p_version, status = 'published'
    where kind = p_kind and id = p_id;
  if not found then
    raise exception 'no such item' using errcode = 'P0002';
  end if;
  if p_from_version is null then
    delete from public.content_drafts where kind = p_kind and id = p_id;
  end if;
end;
$function$;

revoke execute on function public.publish_content(text, text, text, text, integer, text, jsonb, timestamptz)
  from public, anon;
grant execute on function public.publish_content(text, text, text, text, integer, text, jsonb, timestamptz)
  to authenticated;

create or replace function public.record_content_version()
returns trigger
language plpgsql
security definer
set search_path to ''
as $function$
begin
  if new.status <> 'published' then
    return null;
  end if;
  insert into public.content_versions (kind, id, version, meta, body)
  values (new.kind, new.id, new.version, new.meta, new.body)
  on conflict (kind, id, version) do nothing;
  if tg_op = 'UPDATE' and (old.version <> new.version or old.status <> 'published') then
    update public.content_versions set published_at = now()
      where kind = new.kind and id = new.id and version = new.version;
  end if;
  return null;
end;
$function$;
