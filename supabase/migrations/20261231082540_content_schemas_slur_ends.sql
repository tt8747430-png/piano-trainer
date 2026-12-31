update private.content_schemas
set schema = jsonb_set(
  jsonb_set(
  schema,
  '{definitions,shared4,items,oneOf,0,properties,endsOn}', '{"enum": ["above", "below"], "type": "string"}'),
  '{definitions,shared4,items,oneOf,0,properties,endVoice}', '{"enum": [1, 2, 3, 4], "type": "number"}')
where kind = 'piece';
