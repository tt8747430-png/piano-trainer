alter table public.content_items drop constraint if exists content_items_kind_check;
alter table public.content_items add constraint content_items_kind_check
  check (kind in ('piece', 'lesson', 'course', 'journey', 'catalog', 'pattern', 'progression', 'exercise', 'book', 'collection', 'template'));
