import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'

const [, , out] = process.argv
if (!out) {
  console.error('Usage: node scripts/content-schemas-migration.mjs <migration.sql>')
  console.error('Run `node scripts/export-content.mjs` first: it writes content-export/schemas.')
  process.exit(1)
}

const folder = 'content-export/schemas'
const schemas = readdirSync(folder)
  .filter((file) => file.endsWith('.json'))
  .sort()
  .map((file) => ({
    kind: basename(file, '.json'),
    schema: JSON.stringify(JSON.parse(readFileSync(join(folder, file), 'utf8'))),
  }))

const quoted = (text) => {
  let tag = 'schema'
  while (text.includes(`$${tag}$`)) tag += '_'
  return `$${tag}$${text}$${tag}$`
}

const rows = schemas
  .map(({ kind, schema }) => `  ('${kind}', ${quoted(schema)}::jsonb)`)
  .join(',\n')

writeFileSync(
  out,
  `create extension if not exists pg_jsonschema with schema extensions;

create schema if not exists private;

create table if not exists private.content_schemas (
  kind text primary key,
  schema jsonb not null
);

revoke all on private.content_schemas from public, anon, authenticated;

insert into private.content_schemas (kind, schema) values
${rows}
on conflict (kind) do update set schema = excluded.schema;

create or replace function private.refuse_body_outside_schema()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  kind_schema jsonb;
begin
  select schema into kind_schema from private.content_schemas where kind = new.kind;
  if kind_schema is not null
     and not extensions.jsonb_matches_schema(kind_schema::json, new.body) then
    raise exception 'The % "%" does not match its schema', new.kind, new.id
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

revoke all on function private.refuse_body_outside_schema() from public, anon, authenticated;

drop trigger if exists content_items_body_matches_schema on public.content_items;

create trigger content_items_body_matches_schema
  before insert or update of body, status, kind on public.content_items
  for each row
  when (new.status = 'published')
  execute function private.refuse_body_outside_schema();
`,
)

console.log(`Wrote ${out}: ${schemas.map(({ kind }) => kind).join(', ')}`)
