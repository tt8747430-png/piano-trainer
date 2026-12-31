update private.content_schemas
set schema = jsonb_set(
  schema,
  '{definitions,shared4,items,oneOf,0,properties,kind}', '{"enum": ["slur", "tie"], "type": "string"}')
where kind = 'piece';
