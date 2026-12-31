update private.content_schemas
set schema = jsonb_set(
  schema,
  '{definitions,shared2,properties,pedalLook}', '{"enum": ["signs", "line", "dashed"], "type": "string"}')
where kind = 'piece';
