update private.content_schemas
set schema = jsonb_set(
  jsonb_set(
  jsonb_set(
  schema,
  '{anyOf,0,anyOf,1,properties,tempoUnit}', '{"enum": ["breve", "1", "1.", "2", "2.", "4", "4.", "8", "8.", "16"], "type": "string"}'),
  '{definitions,shared1,items,properties,music,properties,tempoUnit}', '{"enum": ["breve", "1", "1.", "2", "2.", "4", "4.", "8", "8.", "16"], "type": "string"}'),
  '{definitions,shared2,properties,tempoLook}', '{"enum": ["mark", "approx", "bracketed", "words", "hidden"], "type": "string"}')
where kind = 'piece';
