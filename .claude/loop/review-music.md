        if '# Review 2: the music parts of' not in l: continue
        def strs(o):
            if isinstance(o,str): yield o
            elif isinstance(o,dict):
                for v in o.values(): yield from strs(v)
            elif isinstance(o,list):
                for v in o: yield from strs(v)
        for s in strs(json.loads(l)):
            if '# Review 2: the music parts of' in s and 'My probe scripts' in s: t=s

if t:
i=t.rindex('\n',0,t.index('# Review 2: the music parts'))+1
j=t.index('
