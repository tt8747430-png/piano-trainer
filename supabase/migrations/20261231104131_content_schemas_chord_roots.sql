update private.content_schemas
set schema = jsonb_set(
  schema,
  '{definitions,shared2,properties,chordPrint,properties,roots}', '{"enum": ["letters", "german"], "type": "string", "default": "letters"}')
where kind = 'piece';
