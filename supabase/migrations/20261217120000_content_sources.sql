-- Content written as Markdown (consolidation A6): an item's English source, a catalog of its texts a language, and a
-- translation memory across items. Editors read and write all three; nobody else reads them, since the app reads only
-- the rows a publish compiles into content_items. No drop or delete statement.

create table if not exists public.content_sources (
  kind       text not null,
  id         text not null,
  source_md  text not null check (octet_length(source_md) < 2000000),
  rev        integer not null default 1 check (rev > 0),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users on delete set null default auth.uid(),
  primary key (kind, id),
  foreign key (kind, id) references public.content_items (kind, id) on delete cascade
);

create table if not exists public.content_catalogs (
  kind       text not null,
  id         text not null,
  lang       text not null check (lang ~ '^[a-z]{2}$' and lang <> 'en'),
  entries    jsonb not null default '{}'::jsonb
               check (jsonb_typeof(entries) = 'object' and octet_length(entries::text) < 4000000),
  source_rev integer not null check (source_rev > 0),
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users on delete set null default auth.uid(),
  primary key (kind, id, lang),
  foreign key (kind, id) references public.content_sources (kind, id) on delete cascade
);

create table if not exists public.content_memory (
  lang       text not null check (lang ~ '^[a-z]{2}$' and lang <> 'en'),
  src_hash   text not null,
  src        text not null check (octet_length(src) < 20000),
  tgt        text not null check (octet_length(tgt) < 40000),
  updated_at timestamptz not null default now(),
  primary key (lang, src_hash)
);

create index if not exists content_sources_updated_by_idx on public.content_sources (updated_by);
create index if not exists content_catalogs_updated_by_idx on public.content_catalogs (updated_by);

alter table public.content_sources enable row level security;
alter table public.content_catalogs enable row level security;
alter table public.content_memory enable row level security;

grant select, insert, update, delete on public.content_sources to authenticated;
grant select, insert, update, delete on public.content_catalogs to authenticated;
grant select, insert, update, delete on public.content_memory to authenticated;

create policy editors on public.content_sources for all to authenticated
  using ((select public.is_content_editor())) with check ((select public.is_content_editor()));
create policy editors on public.content_catalogs for all to authenticated
  using ((select public.is_content_editor())) with check ((select public.is_content_editor()));
create policy editors on public.content_memory for all to authenticated
  using ((select public.is_content_editor())) with check ((select public.is_content_editor()));
