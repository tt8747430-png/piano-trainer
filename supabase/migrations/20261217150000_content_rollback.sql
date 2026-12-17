-- A backup of content rows taken before a bulk write, so one batch can be undone: the row as it was (`item`) or that
-- it did not exist. Nobody reads it through the API; the files in piano-data/backups/database hold the same copy.

create table if not exists private.content_rollback (
  batch    text not null,
  kind     text not null,
  id       text not null,
  existed  boolean not null,
  item     jsonb,
  taken_at timestamptz not null default now(),
  primary key (batch, kind, id)
);

revoke all on private.content_rollback from public, anon, authenticated;
