-- One read policy a role on content_items, so a signed-in read runs one policy instead of three (the performance
-- advisor's multiple_permissive_policies). The same rows as before: a guest reads published rows for everyone; a
-- signed-in reader those, plus published signed-in rows unless the account is anonymous; an editor reads every row.

drop policy if exists published_read_everyone on public.content_items;
drop policy if exists published_read_signed_in on public.content_items;
drop policy if exists editor_read on public.content_items;

create policy guest_read on public.content_items for select to anon
  using (status = 'published' and audience = 'everyone');

create policy signed_in_read on public.content_items for select to authenticated
  using (
    (select public.is_content_editor())
    or (status = 'published' and (
      audience = 'everyone'
      or (audience = 'signed-in' and not coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false))
    ))
  );
