drop policy if exists published_read on public.content_items;

create policy published_read_everyone on public.content_items for select to anon, authenticated
  using (status = 'published' and audience = 'everyone');

create policy published_read_signed_in on public.content_items for select to authenticated
  using (
    status = 'published'
    and audience = 'signed-in'
    and not coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false)
  );

create policy editor_read on public.content_items for select to authenticated
  using ((select public.is_content_editor()));
