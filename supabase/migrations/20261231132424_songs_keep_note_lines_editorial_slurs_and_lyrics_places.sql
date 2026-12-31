update private.content_schemas
set schema = jsonb_insert(
  jsonb_set(
    jsonb_set(
      schema,
      '{definitions,shared2,properties,lyricsPlaces}',
      '{"type": "object", "propertyNames": {"type": "string"}, "additionalProperties": {"type": "object", "required": [], "properties": {"1": {"enum": ["below", "above"], "type": "string"}, "2": {"enum": ["below", "above"], "type": "string"}, "3": {"enum": ["below", "above"], "type": "string"}, "4": {"enum": ["below", "above"], "type": "string"}}, "additionalProperties": false}}'
    ),
    '{definitions,shared4,items,oneOf,0,properties,editorial}',
    '{"const": true}'
  ),
  '{definitions,shared4,items,oneOf,1}',
  jsonb_build_object(
    'type', 'object',
    'additionalProperties', false,
    'required', '["kind", "from", "to", "look"]'::jsonb,
    'properties',
    (schema #> '{definitions,shared4,items,oneOf,0,properties}') - '{side,dashed,grace}'::text[]
      || '{"kind": {"const": "noteLine"}, "look": {"enum": ["solid", "dashed", "arrow", "dashed-arrow", "wavy"], "type": "string"}}'::jsonb
  )
)
where kind = 'piece';
