update private.content_schemas
set schema = jsonb_set(
  jsonb_set(
  jsonb_set(
  jsonb_set(
  jsonb_set(
  jsonb_set(
  jsonb_set(
  jsonb_set(
  jsonb_set(
  schema,
  '{anyOf,0,anyOf,0,properties,pianoAt}', '{"type": "integer", "minimum": 0}'),
  '{anyOf,1,properties,pianoAt}', '{"type": "integer", "minimum": 0}'),
  '{definitions,shared2,properties,systemDividers}', '{"enum": ["both", "left", "none"], "type": "string"}'),
  '{definitions,shared2,properties,pages,properties,templates,items,properties,frames,items,properties,align}', '{"enum": ["centre", "left", "right"], "type": "string"}'),
  '{definitions,shared2,properties,pages,properties,templates,items,properties,frames,items,properties,count}', '{"maximum": 24, "minimum": 1, "type": "integer"}'),
  '{definitions,shared2,properties,pages,properties,templates,items,properties,frames,items,properties,grand}', '{"type": "boolean"}'),
  '{definitions,shared2,properties,pages,properties,templates,items,properties,frames,items,properties,kind}', '{"enum": ["music", "staves", "text"], "type": "string"}'),
  '{definitions,shared2,properties,pages,properties,templates,items,properties,frames,items,properties,text,maxLength}', '5000'),
  '{definitions,shared1,items,properties,music,properties,staves,items,properties,clef,enum}', '["alto", "alto-8vb", "baritone", "baritone-f", "bass", "bass-15ma", "bass-15mb", "bass-8va", "bass-8vb", "french-violin", "invisible", "mezzo-soprano", "percussion", "soprano", "subbass", "tenor", "tenor-8vb", "treble", "treble-15ma", "treble-15mb", "treble-8va", "treble-8vb"]')
where kind = 'piece';
