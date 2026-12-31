update private.content_schemas
set schema = jsonb_set(
  schema,
  '{definitions,shared2,properties,barsPerSystem}', '{"anyOf": [{"enum": ["fit", "breaks"], "type": "string"}, {"maximum": 12, "minimum": 1, "type": "integer"}]}')
where kind = 'piece';
