update private.content_schemas
set schema = jsonb_set(
  schema,
  '{definitions,shared2,properties,verseNumbers}', '{"enum": ["start", "system", "never"], "type": "string"}')
where kind = 'piece';
