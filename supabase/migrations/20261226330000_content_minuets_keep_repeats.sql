-- Five Bach minuets close with a repeat and a fermata, which 20261226320000_content_final_barlines read as a plain
-- barline. They go back to the rows kept in private.content_rollback (batch 'final-barlines').

update public.content_items as item
set body = kept.item->'body', version = kept.item->>'version'
from private.content_rollback as kept
where kept.batch = 'final-barlines'
  and kept.kind = 'piece'
  and kept.id in ('bwv-anh-117a', 'bwv-anh-117b', 'bwv-anh-119', 'bwv-anh-120', 'bwv-anh-121')
  and item.kind = kept.kind
  and item.id = kept.id;
