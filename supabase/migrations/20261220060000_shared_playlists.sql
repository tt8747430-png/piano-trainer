-- The library's folders are playlists: the table of playlists shared with a group, its key column, its indexes,
-- constraints, trigger and guard function take the playlist's name. Renamed in place: every row, grant and policy
-- stays as it was.

alter table public.shared_folders rename to shared_playlists;
alter table public.shared_playlists rename column folder_key to playlist_key;

alter index public.shared_folders_group_idx rename to shared_playlists_group_idx;
alter index public.shared_folders_owner_idx rename to shared_playlists_owner_idx;
alter index public.shared_folders_updated_by_idx rename to shared_playlists_updated_by_idx;

-- The primary key, the unique key, the foreign keys and the checks were named by Postgres after the table and its
-- columns; each takes the new names (a key's index is renamed with it).
do $$
declare
  named record;
begin
  for named in
    select conname
    from pg_constraint
    where conrelid = 'public.shared_playlists'::regclass
      and conname like 'shared\_folders\_%'
  loop
    execute format(
      'alter table public.shared_playlists rename constraint %I to %I',
      named.conname,
      replace(replace(named.conname, 'shared_folders_', 'shared_playlists_'), 'folder_key', 'playlist_key')
    );
  end loop;
end;
$$;

alter function private.guard_shared_folder() rename to guard_shared_playlist;

-- What a member who may edit can change of a shared playlist: its songs, name and look, never whose it is, which
-- group has it or whether others may edit. Each write says when and by whom.
create or replace function private.guard_shared_playlist()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if old.owner <> (select auth.uid()) then
    new.owner := old.owner;
    new.group_id := old.group_id;
    new.playlist_key := old.playlist_key;
    new.can_edit := old.can_edit;
  end if;
  new.updated_at := now();
  new.updated_by := (select auth.uid());
  return new;
end;
$$;
revoke execute on function private.guard_shared_playlist() from public, anon;

alter trigger guard_shared_folder on public.shared_playlists rename to guard_shared_playlist;
