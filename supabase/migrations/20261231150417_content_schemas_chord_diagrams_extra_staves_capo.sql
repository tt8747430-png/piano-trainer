update private.content_schemas
set schema = jsonb_set(
  jsonb_set(
  jsonb_set(
  jsonb_set(
  schema,
  '{definitions,shared2,properties,chordDiagrams}',
  '{"enum": ["above", "both", "list", "none"], "type": "string"}'
),
  '{definitions,shared2,properties,capo}',
  '{"maximum": 11, "minimum": 1, "type": "number"}'
),
  '{definitions,shared2,properties,capoPlace}',
  '{"enum": ["above", "below", "only"], "type": "string"}'
),
  '{definitions,shared1,items,properties,music,properties,staves,items,properties,extra}',
  '{"additionalProperties": false, "properties": {"bars": {"items": {"additionalProperties": false, "properties": {"first": {"minimum": 0, "type": "integer"}, "last": {"minimum": 0, "type": "integer"}}, "required": ["first", "last"], "type": "object"}, "type": "array"}, "hand": {"enum": ["lh", "rh"], "type": "string"}, "side": {"enum": ["above", "below"], "type": "string"}}, "required": ["bars", "hand", "side"], "type": "object"}'
)
where kind = 'piece';
