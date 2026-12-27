-- The minuet BWV Anh. 118 already closed with a final barline and a fermata, so 20261226320000_content_final_barlines
-- wrote a second one. It goes back to the row kept in private.content_rollback (batch 'final-barlines').

update public.content_items as item
set body = kept.item->'body', version = kept.item->>'version'
from private.content_rollback as kept
where kept.batch = 'final-barlines'
  and kept.kind = 'piece'
  and kept.id = 'bwv-anh-118'
  and item.kind = kept.kind
  and item.id = kept.id;
